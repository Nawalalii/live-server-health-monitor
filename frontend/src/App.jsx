import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

function App() {
  const [reading, setReading] = useState(null);
  const [recentReadings, setRecentReadings] = useState([]);
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    const socket = new WebSocket("ws://127.0.0.1:8000/ws/metrics");

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      setReading(data);

      const newReading = {
        id: Date.now(),
        value: data.value,
        memory: data.memory,
        status: data.status,
      };

      setRecentReadings((previousReadings) => [
        ...previousReadings.slice(-9),
        newReading,
      ]);

      // Add only warnings to the warnings list
      if (data.status === "warning") {
        setWarnings((previousWarnings) => [
          newReading,
          ...previousWarnings,
        ]);
      }
    };

    // Load recent readings from PostgreSQL
    fetch("http://127.0.0.1:8000/api/readings/recent")
      .then((response) => response.json())
      .then((data) => {
        setRecentReadings(data);

        // Keep only warning readings
        setWarnings(
          data.filter((item) => item.status === "warning")
        );
      })
      .catch((error) => console.error(error));

    return () => socket.close();
  }, []);

  return (
    <div className="dashboard">
      <h1>Live Server Health Monitor</h1>
      <p className="subtitle">Real-time server monitoring dashboard</p>

      <div className="metrics">
        <div className="card">
          <h2>CPU Usage</h2>

          {reading ? (
            <>
              <div className="value">{reading.value}%</div>
              <div className={`status ${reading.status}`}>
                {reading.status}
              </div>
            </>
          ) : (
            <p>Waiting for live data...</p>
          )}
        </div>

        <div className="card">
          <h2>Memory Usage</h2>

          {reading ? (
            <div className="value">{reading.memory}%</div>
          ) : (
            <p>Waiting for live data...</p>
          )}
        </div>
      </div>

      <div className="card">
        <h2>CPU Usage History</h2>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={recentReadings}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="id" hide />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2>Recent Readings</h2>

        {recentReadings
          .slice()
          .reverse()
          .slice(0, 10)
          .map((item) => (
            <div className="reading-row" key={item.id}>
              <span>CPU: {item.value}%</span>
              <span>Memory: {item.memory ?? "N/A"}%</span>
              <span className={`status ${item.status}`}>
                {item.status}
              </span>
            </div>
          ))}
      </div>

      <div className="card">
        <h2>Recent Warnings</h2>

        {warnings.length > 0 ? (
          warnings.map((item) => (
            <div className="warning-row" key={item.id}>
              <span>⚠️ CPU: {item.value}%</span>
              <span>Memory: {item.memory ?? "N/A"}%</span>
              <span className="status warning">warning</span>
            </div>
          ))
        ) : (
          <p>No warnings detected yet 🎉</p>
        )}
      </div>
    </div>
  );
}

export default App;
