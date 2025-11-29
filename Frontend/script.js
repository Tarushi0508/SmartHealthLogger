// Load Google Charts
google.charts.load('current', { packages: ['corechart'] });

// Backend API URL
const API_URL = "http://localhost:5000";

// Show Success Message
function showSuccess(msg) {
    let box = document.getElementById("successBox");

    if (!box) {
        box = document.createElement("div");
        box.id = "successBox";
        box.style.position = "fixed";
        box.style.top = "20px";
        box.style.right = "20px";
        box.style.background = "#4CAF50";
        box.style.color = "white";
        box.style.padding = "12px 18px";
        box.style.borderRadius = "8px";
        box.style.fontSize = "16px";
        box.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
        box.style.zIndex = "9999";
        document.body.appendChild(box);
    }

    box.innerText = msg;
    box.style.display = "block";

    setTimeout(() => {
        box.style.display = "none";
    }, 2000);
}

// -------------------- ADD LOG --------------------
async function addLog(e) {
    e.preventDefault(); // Prevent page refresh

    const heartRate = document.getElementById("heartRate").value;
    const bloodPressure = document.getElementById("bloodPressure").value;
    const steps = document.getElementById("steps").value;

    if (!heartRate || !bloodPressure || !steps) {
        alert("Please fill all fields");
        return;
    }

    try {
        const res = await fetch(`${API_URL}/add-log`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ heartRate, bloodPressure, steps })
        });

        if (!res.ok) throw new Error("Failed to add log");

        // Clear input fields
        document.getElementById("heartRate").value = "";
        document.getElementById("bloodPressure").value = "";
        document.getElementById("steps").value = "";

        // SUCCESS MESSAGE
        showSuccess("Log added successfully!");

        // Fetch updated logs
        await fetchLogs();

    } catch (error) {
        console.error("Add Log Error:", error);
        alert("Error adding log.");
    }
}

// -------------------- FETCH LOGS --------------------
async function fetchLogs() {
    try {
        const res = await fetch(`${API_URL}/logs?_=${Date.now()}`);
        if (!res.ok) throw new Error("Failed to fetch logs");

        const logs = await res.json();
        const container = document.getElementById("logContainer");
        container.innerHTML = "";

        logs.forEach(log => {
            const date = new Date(log.createdAt).toLocaleString();
            const hrColor = log.heartRate < 60 || log.heartRate > 100 ? "red" : "green";
            const [sys, dia] = log.bloodPressure.split("/").map(Number);

            const bpColor =
                sys < 90 || sys > 120 || dia < 60 || dia > 80 ? "red" : "green";

            const logDiv = document.createElement("div");
            logDiv.className = "log-card";
            logDiv.innerHTML = `
                <p><b>Date:</b> ${date}</p>
                <p><b>Heart Rate:</b> <span style="color:${hrColor}">${log.heartRate} bpm</span></p>
                <p><b>Blood Pressure:</b> <span style="color:${bpColor}">${log.bloodPressure}</span></p>
                <p><b>Steps:</b> ${log.steps}</p>
            `;

            container.appendChild(logDiv);
        });

        // Draw charts
        if (google.visualization) {
            drawStepsChart(logs);
            drawHeartRateChart(logs);
            drawBPChart(logs);
        }

    } catch (error) {
        console.error(error);
        document.getElementById("logContainer").innerHTML =
            "<p style='text-align:center;color:red;'>Failed to load logs.</p>";
    }
}

// -------------------- CHART FUNCTIONS --------------------
function drawStepsChart(logs) {
    const dataArray = [["Date", "Steps"]];
    logs.forEach(log => {
        dataArray.push([new Date(log.createdAt).toLocaleDateString(), Number(log.steps)]);
    });

    const data = google.visualization.arrayToDataTable(dataArray);

    const chart = new google.visualization.LineChart(
        document.getElementById("stepsChart")
    );

    chart.draw(data, {
        title: "Steps Over Time",
        backgroundColor: "transparent",
        colors: ["#34d399"],
        legend: { position: "none" },
        chartArea: { width: "90%", height: "70%" }
    });
}

function drawHeartRateChart(logs) {
    const dataArray = [["Date", "Heart Rate"]];
    logs.forEach(log => {
        dataArray.push([new Date(log.createdAt).toLocaleDateString(), Number(log.heartRate)]);
    });

    const data = google.visualization.arrayToDataTable(dataArray);

    const chart = new google.visualization.LineChart(
        document.getElementById("heartRateChart")
    );

    chart.draw(data, {
        title: "Heart Rate Over Time",
        backgroundColor: "transparent",
        colors: ["#10b981"],
        legend: { position: "none" },
        chartArea: { width: "90%", height: "70%" }
    });
}

function drawBPChart(logs) {
    const dataArray = [["Date", "Systolic", "Diastolic"]];
    logs.forEach(log => {
        const [sys, dia] = log.bloodPressure.split("/").map(Number);
        dataArray.push([new Date(log.createdAt).toLocaleDateString(), sys, dia]);
    });

    const data = google.visualization.arrayToDataTable(dataArray);

    const chart = new google.visualization.LineChart(
        document.getElementById("bpChart")
    );

    chart.draw(data, {
        title: "Blood Pressure Over Time",
        backgroundColor: "transparent",
        colors: ["#34d399", "#10b981"],
        legend: { position: "bottom" },
        chartArea: { width: "90%", height: "70%" }
    });
}

// -------------------- INITIAL LOAD --------------------
google.charts.setOnLoadCallback(fetchLogs);

// Form submit listener
document.getElementById("healthForm").addEventListener("submit", addLog);




















