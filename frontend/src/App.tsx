import { useState } from "react";
import { cityGraph } from "./data/cityGraph";
import type { NodeId } from "./lib/types";

type RideStatus = "idle" | "searching" | "driver-found" | "arriving" | "in-ride" | "completed";

interface Driver {
  id: string;
  name: string;
  rating: number;
  vehicle: string;
  plate: string;
}

const generateDriver = (): Driver => {
  const names = ["Rahul S.", "Priya M.", "Amit K.", "Sneha R.", "Vikram P.", "Kavya T.", "Raj N.", "Anjali D."];
  const vehicles = ["Toyota Innova", "Honda City", "Maruti Swift", "Hyundai Creta", "Tata Nexon"];
  const plates = ["KA 01 AB", "KA 05 CD", "KA 09 EF", "KA 12 GH", "KA 15 JK"];
  return {
    id: `DRV-${Math.floor(Math.random() * 9000) + 1000}`,
    name: names[Math.floor(Math.random() * names.length)],
    rating: Number((4.5 + Math.random() * 0.5).toFixed(1)),
    vehicle: vehicles[Math.floor(Math.random() * vehicles.length)],
    plate: plates[Math.floor(Math.random() * plates.length)],
  };
};

function App() {
  const [pickup, setPickup] = useState<string>("");
  const [drop, setDrop] = useState<string>("");
  const [status, setStatus] = useState<RideStatus>("idle");
  const [driver, setDriver] = useState<Driver | null>(null);
  const [eta, setEta] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [fare, setFare] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleRequestRide = () => {
    if (!pickup || !drop || pickup === drop) {
      showToast("Please select valid pickup and drop locations");
      return;
    }
    
    setStatus("searching");
    setDriver(null);
    
    showToast("Finding your driver...");
    
    setTimeout(() => {
      const newDriver = generateDriver();
      setDriver(newDriver);
      setStatus("driver-found");
      setEta(Math.floor(Math.random() * 5) + 3);
      setFare(Math.floor(Math.random() * 200) + 150);
      showToast(`${newDriver.name} is on the way!`);
      
      setTimeout(() => {
        setStatus("arriving");
        setEta(Math.floor(Math.random() * 3) + 1);
        
        setTimeout(() => {
          setStatus("in-ride");
          showToast("Trip started - enjoy your ride!");
          
          setTimeout(() => {
            setStatus("completed");
            showToast("Trip completed! Thanks for riding with us.");
          }, 5000 + Math.random() * 3000);
        }, 3000 + Math.random() * 2000);
      }, 3000 + Math.random() * 2000);
    }, 2000 + Math.random() * 1000);
  };

  const handleCancel = () => {
    setStatus("idle");
    setDriver(null);
    showToast("Ride cancelled");
  };

  const handleNewRide = () => {
    setStatus("idle");
    setDriver(null);
    setPickup("");
    setDrop("");
  };

  const getStatusTitle = () => {
    switch (status) {
      case "searching": return "Finding your driver...";
      case "driver-found": return "Driver confirmed!";
      case "arriving": return "Driver is arriving";
      case "in-ride": return "On your way";
      case "completed": return "Trip completed";
      default: return "";
    }
  };

  const getStatusDescription = () => {
    switch (status) {
      case "searching": return "Searching for nearby drivers";
      case "driver-found": return driver ? `${driver.name} is heading to you` : "";
      case "arriving": return `${driver?.name} is almost there`;
      case "in-ride": return "Enjoy your trip to your destination";
      case "completed": return "Thank you for riding with Uber";
      default: return "";
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case "searching": return "🔍";
      case "driver-found": return "✓";
      case "arriving": return "🚗";
      case "in-ride": return "🛣️";
      case "completed": return "⭐";
      default: return "";
    }
  };

  const getProgressSteps = () => {
    const steps = ["Request", "Matched", "Arriving", "In Ride", "Done"];
    const currentIndex = status === "idle" ? -1 
      : status === "searching" ? 0 
      : status === "driver-found" ? 1 
      : status === "arriving" ? 2 
      : status === "in-ride" ? 3 
      : 4;
    
    return { steps, currentIndex };
  };

  const { steps, currentIndex } = getProgressSteps();

  return (
    <div className="app">
      <header className="header">
        <div className="header-logo">Uber</div>
        <div className="header-actions">
          <button className="header-btn header-btn--outline">Sign in</button>
          <button className="header-btn header-btn--primary">Sign up</button>
        </div>
      </header>

      <main className="main-content">
        {status === "idle" ? (
          <>
            <section className="hero-section">
              <h1 className="hero-title">Request a ride</h1>
              <p className="hero-subtitle">Choose your pickup and destination</p>
              
              <div className="ride-form">
                <div className="ride-form-tabs">
                  <button className="ride-form-tab ride-form-tab--active">
                    🚗 Ride
                  </button>
                  <button className="ride-form-tab">
                    🚙 Uber Auto
                  </button>
                  <button className="ride-form-tab">
                    🛵 Moto
                  </button>
                </div>
                
                <div className="ride-form-content">
                  <div className="form-group">
                    <label className="form-label">Pickup</label>
                    <select 
                      className="form-select"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value as NodeId)}
                    >
                      <option value="">Add pickup location</option>
                      {cityGraph.nodeList.map(n => (
                        <option key={n.id} value={n.id}>{n.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-divider">
                    <div className="form-divider-line"></div>
                    <div className="form-divider-icon">⬇</div>
                    <div className="form-divider-line"></div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Drop-off</label>
                    <select 
                      className="form-select"
                      value={drop}
                      onChange={(e) => setDrop(e.target.value as NodeId)}
                    >
                      <option value="">Add destination</option>
                      {cityGraph.nodeList.map(n => (
                        <option key={n.id} value={n.id}>{n.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <button 
                    className="submit-btn"
                    onClick={handleRequestRide}
                    disabled={!pickup || !drop}
                  >
                    Request Uber
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="current-ride">
            <div className="status-card">
              <div className="status-header">
                <div className={`status-icon status-icon--${status === "searching" ? "searching" : status === "driver-found" ? "driver-found" : status === "arriving" ? "arriving" : status === "in-ride" ? "in-ride" : "completed"}`}>
                  {getStatusIcon()}
                </div>
                <div className="status-info">
                  <h3>{getStatusTitle()}</h3>
                  <p>{getStatusDescription()}</p>
                </div>
              </div>
              
              <div className="status-details">
                {status !== "completed" && (
                  <div className="ride-progress">
                    {steps.map((step, i) => (
                      <div key={step} className="progress-step">
                        <div className={`progress-dot ${i <= currentIndex ? "progress-dot--active" : ""} ${i < currentIndex ? "progress-dot--completed" : ""}`}></div>
                        <span className="progress-label">{step}</span>
                        {i < steps.length - 1 && <div className={`progress-line ${i < currentIndex ? "progress-line--active" : ""}`}></div>}
                      </div>
                    ))}
                  </div>
                )}
                
                {driver && (status === "driver-found" || status === "arriving" || status === "in-ride") && (
                  <>
                    <div className="driver-card">
                      <div className="driver-avatar">
                        {driver.name.charAt(0)}
                      </div>
                      <div className="driver-info">
                        <div className="driver-name">{driver.name}</div>
                        <div className="driver-rating">
                          ⭐ {driver.rating}
                        </div>
                        <div className="driver-vehicle">{driver.vehicle}</div>
                      </div>
                    </div>
                    
                    <div className="vehicle-info">
                      <div className="vehicle-icon">🚗</div>
                      <div className="vehicle-details">
                        <div className="vehicle-plate">{driver.plate}</div>
                        <div className="vehicle-type">{driver.vehicle}</div>
                      </div>
                      {status !== "in-ride" && <div style={{fontWeight: 600, fontSize: "1.25rem"}}>{eta} min</div>}
                    </div>
                  </>
                )}
                
                {status === "in-ride" && (
                  <div className="trip-summary">
                    <div className="trip-row">
                      <span className="trip-label">Pickup</span>
                      <span className="trip-value">{cityGraph.nodeList.find(n => n.id === pickup)?.label}</span>
                    </div>
                    <div className="trip-row">
                      <span className="trip-label">Drop-off</span>
                      <span className="trip-value">{cityGraph.nodeList.find(n => n.id === drop)?.label}</span>
                    </div>
                    <div className="trip-row">
                      <span className="trip-label">Estimated fare</span>
                      <span className="trip-value">₹{fare}</span>
                    </div>
                  </div>
                )}
                
                {status === "completed" && (
                  <div className="trip-summary">
                    <div className="trip-row">
                      <span className="trip-label">Trip completed</span>
                      <span className="trip-value">✓</span>
                    </div>
                    <div className="trip-row">
                      <span className="trip-label">Total fare</span>
                      <span className="trip-value trip-total">₹{fare}</span>
                    </div>
                  </div>
                )}
                
                <div className="action-row">
                  {status === "searching" && (
                    <button className="action-btn action-btn--outline" onClick={handleCancel}>
                      Cancel
                    </button>
                  )}
                  {status === "driver-found" && (
                    <>
                      <button className="action-btn action-btn--outline" onClick={handleCancel}>
                        Cancel
                      </button>
                      <button className="action-btn action-btn--primary">
                        📞 Call driver
                      </button>
                    </>
                  )}
                  {status === "arriving" && (
                    <button className="action-btn action-btn--primary">
                      📞 Call driver
                    </button>
                  )}
                  {status === "in-ride" && (
                    <button className="action-btn action-btn--primary">
                      📞 Contact support
                    </button>
                  )}
                  {status === "completed" && (
                    <button className="action-btn action-btn--primary" onClick={handleNewRide}>
                      Request another ride
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;