import { cityGraph, getEdge, getNode } from "../data/cityGraph";
import { clamp, lerp } from "../lib/math";
import type { DriverSeed, NodeId, SimulationDriver } from "../lib/types";
import { findShortestNodePath } from "./pathing";

interface RuntimeDriver extends SimulationDriver {
  loopIndex: number;
  phase: "pickup" | "drop" | "boarding" | "dropping" | null;
  dropNodeId: NodeId | null;
  holdAtNodeId: NodeId | null;
  waitRemainingMs: number;
}

export class SimulationEngine {
  private readonly drivers = new Map<string, RuntimeDriver>();
  private readonly BOARDING_DELAY_MS = 3000;
  private readonly DROPPING_DELAY_MS = 2500;

  constructor(driverSeeds: DriverSeed[]) {
    for (const seed of driverSeeds) {
      const loopIndex = seed.routeLoop.findIndex(
        (nodeId, index) =>
          nodeId === seed.currentEdge[0] &&
          seed.routeLoop[(index + 1) % seed.routeLoop.length] === seed.currentEdge[1],
      );
      const driver = this.createRuntimeDriver(seed, loopIndex >= 0 ? loopIndex : 0);
      this.drivers.set(driver.id, driver);
    }
  }

  advance(deltaMs: number): void {
    for (const driver of this.drivers.values()) {
      if (driver.waitRemainingMs > 0) {
        driver.waitRemainingMs -= deltaMs;
        if (driver.waitRemainingMs <= 0) {
          driver.waitRemainingMs = 0;
          // Delay finished, wait for orchestrator to move state or continue
        }
        this.positionAtNode(driver, driver.holdAtNodeId!);
        continue;
      }

      if (driver.holdAtNodeId) {
        this.positionAtNode(driver, driver.holdAtNodeId);
        continue;
      }

      if (driver.state === "assigned") {
        driver.state = "to_pickup";
      }

      const [from, to] = driver.currentEdge;
      const edge = getEdge(from, to);
      const progressDelta = (driver.speed * (deltaMs / 1000)) / edge.distanceKm;
      driver.edgeProgress += progressDelta;

      while (driver.edgeProgress >= 1) {
        const arrivedNode = driver.currentEdge[1];
        driver.edgeProgress = clamp(driver.edgeProgress - 1, 0, 1);

        if (
          (driver.state === "to_pickup" || driver.state === "in_ride") &&
          driver.targetNodeId === arrivedNode &&
          driver.pendingNodes.length === 0
        ) {
          driver.holdAtNodeId = arrivedNode;
          if (driver.phase === "pickup") {
            driver.phase = "boarding";
            driver.waitRemainingMs = this.BOARDING_DELAY_MS;
          } else if (driver.phase === "drop") {
            driver.phase = "dropping";
            driver.waitRemainingMs = this.DROPPING_DELAY_MS;
          }
          this.positionAtNode(driver, arrivedNode);
          break;
        }

        const nextNode = this.resolveNextNode(driver, arrivedNode);
        if (!nextNode) {
          driver.holdAtNodeId = arrivedNode;
          this.positionAtNode(driver, arrivedNode);
          break;
        }

        driver.currentEdge = [arrivedNode, nextNode];
      }

      if (!driver.holdAtNodeId) {
        this.positionOnEdge(driver);
      }
    }
  }

  assignRide(
    driverId: string,
    rideId: string,
    pickupNodeId: NodeId,
    dropNodeId: NodeId,
  ): void {
    const driver = this.drivers.get(driverId);
    if (!driver) {
      return;
    }

    driver.assignedRideId = rideId;
    driver.dropNodeId = dropNodeId;
    driver.phase = "pickup";
    driver.state = "assigned";
    driver.holdAtNodeId = null;
    driver.waitRemainingMs = 0;

    const anchorNode = this.reorientDriverToNearestNode(driver);
    const path = findShortestNodePath(anchorNode, pickupNodeId);

    driver.targetNodeId = pickupNodeId;
    driver.pendingNodes = path.slice(1);
    driver.activeRoute = this.buildActiveRoute(driver);
  }

  beginRide(driverId: string, rideId: string, dropNodeId: NodeId): void {
    const driver = this.drivers.get(driverId);
    if (!driver || driver.assignedRideId !== rideId) {
      return;
    }

    const origin = driver.holdAtNodeId ?? driver.targetNodeId;
    if (!origin) {
      return;
    }

    const path = findShortestNodePath(origin, dropNodeId);
    driver.phase = "drop";
    driver.state = "in_ride";
    driver.targetNodeId = dropNodeId;
    driver.dropNodeId = dropNodeId;
    driver.pendingNodes = [];
    driver.holdAtNodeId = null;
    driver.waitRemainingMs = 0;

    if (path.length <= 1) {
      driver.holdAtNodeId = dropNodeId;
      this.positionAtNode(driver, dropNodeId);
      return;
    }

    driver.currentEdge = [path[0], path[1]];
    driver.edgeProgress = 0;
    driver.pendingNodes = path.slice(2);
    driver.activeRoute = this.buildActiveRoute(driver);
    this.positionOnEdge(driver);
  }

  releaseDriver(driverId: string): void {
    const driver = this.drivers.get(driverId);
    if (!driver) {
      return;
    }

    const currentNode =
      driver.holdAtNodeId ?? driver.currentNodeId ?? driver.currentEdge[1];
    const loopIndex = this.findLoopIndex(driver.routeLoop, currentNode);
    const nextNode = driver.routeLoop[(loopIndex + 1) % driver.routeLoop.length];

    driver.assignedRideId = null;
    driver.targetNodeId = null;
    driver.dropNodeId = null;
    driver.pendingNodes = [];
    driver.activeRoute = [];
    driver.phase = null;
    driver.loopIndex = loopIndex;
    driver.state = "returning";
    driver.holdAtNodeId = null;
    driver.waitRemainingMs = 0;
    driver.currentEdge = [currentNode, nextNode];
    driver.edgeProgress = 0;
    this.positionOnEdge(driver);
  }

  isDriverAtPickup(driverId: string, rideId: string): boolean {
    const driver = this.drivers.get(driverId);
    return Boolean(
      driver &&
        driver.assignedRideId === rideId &&
        driver.phase === "boarding" &&
        driver.waitRemainingMs === 0 &&
        driver.holdAtNodeId === driver.targetNodeId,
    );
  }

  isDriverAtDrop(driverId: string, rideId: string): boolean {
    const driver = this.drivers.get(driverId);
    return Boolean(
      driver &&
        driver.assignedRideId === rideId &&
        driver.phase === "dropping" &&
        driver.waitRemainingMs === 0 &&
        driver.holdAtNodeId === driver.targetNodeId,
    );
  }

  getSnapshot(): SimulationDriver[] {
    return Array.from(this.drivers.values()).map((driver) => ({
      id: driver.id,
      currentEdge: [...driver.currentEdge] as readonly [NodeId, NodeId],
      edgeProgress: driver.edgeProgress,
      speed: driver.speed,
      routeLoop: [...driver.routeLoop],
      state: driver.state,
      lat: driver.lat,
      lng: driver.lng,
      screenX: driver.screenX,
      screenY: driver.screenY,
      assignedRideId: driver.assignedRideId,
      currentNodeId: driver.currentNodeId,
      targetNodeId: driver.targetNodeId,
      pendingNodes: [...driver.pendingNodes],
      activeRoute: [...driver.activeRoute],
    }));
  }

  private createRuntimeDriver(seed: DriverSeed, loopIndex: number): RuntimeDriver {
    const fromNode = getNode(seed.currentEdge[0]);
    const toNode = getNode(seed.currentEdge[1]);
    return {
      ...seed,
      state: "roaming",
      lat: lerp(fromNode.latitude, toNode.latitude, seed.edgeProgress),
      lng: lerp(fromNode.longitude, toNode.longitude, seed.edgeProgress),
      screenX: lerp(fromNode.x, toNode.x, seed.edgeProgress),
      screenY: lerp(fromNode.y, toNode.y, seed.edgeProgress),
      assignedRideId: null,
      currentNodeId: null,
      targetNodeId: null,
      pendingNodes: [],
      activeRoute: [],
      loopIndex,
      phase: null,
      dropNodeId: null,
      holdAtNodeId: null,
      waitRemainingMs: 0,
    };
  }

  private reorientDriverToNearestNode(driver: RuntimeDriver): NodeId {
    if (driver.holdAtNodeId) {
      return driver.holdAtNodeId;
    }

    const [from, to] = driver.currentEdge;
    const edgeLength = getEdge(from, to).distanceKm;
    const distanceToFrom = edgeLength * driver.edgeProgress;
    const distanceToTo = edgeLength * (1 - driver.edgeProgress);

    if (distanceToFrom < distanceToTo) {
      driver.currentEdge = [to, from];
      driver.edgeProgress = clamp(1 - driver.edgeProgress, 0, 1);
      this.positionOnEdge(driver);
      return from;
    }

    return to;
  }

  private resolveNextNode(
    driver: RuntimeDriver,
    arrivedNode: NodeId,
  ): NodeId | null {
    driver.currentNodeId = arrivedNode;

    if (driver.pendingNodes.length > 0) {
      const nextNode = driver.pendingNodes.shift() ?? null;
      driver.activeRoute = this.buildActiveRoute(driver, arrivedNode);
      return nextNode;
    }

    if (driver.state === "returning") {
      driver.state = "roaming";
    }

    if (driver.state === "roaming") {
      const currentLoopIndex = this.findLoopIndex(driver.routeLoop, arrivedNode);
      driver.loopIndex = currentLoopIndex;
      return driver.routeLoop[(currentLoopIndex + 1) % driver.routeLoop.length];
    }

    driver.activeRoute = [];
    return null;
  }

  private buildActiveRoute(
    driver: RuntimeDriver,
    arrivedNode?: NodeId,
  ): NodeId[] {
    if (!driver.targetNodeId) {
      return [];
    }

    const anchorNode = arrivedNode ?? driver.currentEdge[1];
    const route = [anchorNode, ...driver.pendingNodes];
    return route.filter((nodeId, index) => route.indexOf(nodeId) === index);
  }

  private positionOnEdge(driver: RuntimeDriver): void {
    const [from, to] = driver.currentEdge;
    const fromNode = getNode(from);
    const toNode = getNode(to);
    const progress = clamp(driver.edgeProgress, 0, 1);
    driver.lat = lerp(fromNode.latitude, toNode.latitude, progress);
    driver.lng = lerp(fromNode.longitude, toNode.longitude, progress);
    driver.screenX = lerp(fromNode.x, toNode.x, progress);
    driver.screenY = lerp(fromNode.y, toNode.y, progress);
    driver.currentNodeId = progress === 1 ? to : null;
    driver.activeRoute = this.buildActiveRoute(driver);
  }

  private positionAtNode(driver: RuntimeDriver, nodeId: NodeId): void {
    const node = getNode(nodeId);
    driver.lat = node.latitude;
    driver.lng = node.longitude;
    driver.screenX = node.x;
    driver.screenY = node.y;
    driver.edgeProgress = 1;
    driver.currentNodeId = nodeId;
    driver.activeRoute = [];
  }

  private findLoopIndex(routeLoop: NodeId[], nodeId: NodeId): number {
    const index = routeLoop.findIndex((entry) => entry === nodeId);
    return index >= 0 ? index : 0;
  }
}

export const simulationGraph = cityGraph;
