import React, { useState } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Box,
  Divider
} from "@mui/material";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

function App() {
  const [file, setFile] = useState(null);
  const [date, setDate] = useState("");
  const [data, setData] = useState([]);
  const [searched, setSearched] = useState(false);
  const [showNoDataMessage, setShowNoDataMessage] = useState(false); // ⭐ NEW

  // ⭐ UPDATED premium section header style
  const sectionHeaderStyle = {
    background: "linear-gradient(90deg, #e8eeff, #f4f7ff)",
    padding: "12px 18px",
    borderRadius: "10px",
    marginBottom: "20px",
    color: "#1e3a8a",
    fontWeight: "700",
    fontSize: "18px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.06)",
    letterSpacing: "0.2px"
  };

  // ---------------- UPLOAD CSV ----------------
  const handleUpload = async () => {
    if (!file) return alert("Select a CSV file first");

    try {
      const formData = new FormData();
      formData.append("file", file);
      await axios.post("http://localhost:8080/api/stock/upload", formData);
      alert("✅ CSV Uploaded Successfully");
    } catch (error) {
      alert("❌ Upload failed");
    }
  };

  // ---------------- RUN RECONCILIATION ----------------
  const handleReconcile = async () => {
    if (!date) return alert("Select a date");

    setSearched(true);
    setShowNoDataMessage(false); // reset message on every search

    try {
      const res = await axios.get(
        `http://localhost:8080/api/reconciliation?date=${date}`
      );
      setData(res.data);

      // ⭐ If no data → show message AFTER 2 seconds
      if (res.data.length === 0) {
        setTimeout(() => {
          setShowNoDataMessage(true);
        }, 2000); // 2 sec delay
      }

    } catch {
      alert("❌ Failed to fetch data");
    }
  };

  // ---------------- KPI DATA ----------------
  const stats = {
    totalIn: data.reduce((sum, d) => sum + d.totalIn, 0),
    totalOut: data.reduce((sum, d) => sum + d.totalOut, 0),
    mismatch: data.filter((d) => d.status === "MISMATCH").length
  };

  const pieData = [
    { name: "MATCH", value: data.filter((d) => d.status === "MATCH").length },
    { name: "MISMATCH", value: data.filter((d) => d.status === "MISMATCH").length }
  ];

  // ---------------- DOWNLOAD REPORT ----------------
  const downloadReport = () => {
    const csv =
      "SKU,IN,OUT,NET,STATUS,REASON\n" +
      data
        .map(
          (d) =>
            `${d.sku},${d.totalIn},${d.totalOut},${d.netStock},${d.status},${d.reason}`
        )
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "Reconciliation_Report.csv";
    link.click();
  };

  return (
    <Container maxWidth="md" style={{ marginTop: 30 }}>
      
      {/* MAIN HEADER */}
      <Typography
        variant="h4"
        gutterBottom
        align="center"
        sx={{ fontWeight: "bold", color: "#1e293b" }}
      >
        📦 Inventory Reconciliation Dashboard
      </Typography>

      <Divider sx={{ mb: 3 }} />

      {/* UPLOAD SECTION */}
      <Card sx={{ mb: 4, boxShadow: 3, borderRadius: "12px" }}>
        <CardContent>
          <div style={sectionHeaderStyle}>Upload Stock Movement CSV</div>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                fullWidth
                variant="contained"
                color="success"
                onClick={handleUpload}
              >
                Upload CSV
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* RECONCILIATION SECTION */}
      <Card sx={{ mb: 4, boxShadow: 3, borderRadius: "12px" }}>
        <CardContent>
          <div style={sectionHeaderStyle}>Run Reconciliation</div>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Button fullWidth variant="contained" onClick={handleReconcile}>
                Run Reconciliation
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* KPI CARDS */}
      {searched && data.length > 0 && (
        <Card sx={{ mb: 4, boxShadow: 3, borderRadius: "12px" }}>
          <CardContent>
            <div style={sectionHeaderStyle}>Summary KPIs</div>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Card sx={{ background: "#dbeafe", boxShadow: 1 }}>
                  <CardContent>
                    <Typography>Total IN</Typography>
                    <Typography variant="h4">{stats.totalIn}</Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card sx={{ background: "#dcfce7", boxShadow: 1 }}>
                  <CardContent>
                    <Typography>Total OUT</Typography>
                    <Typography variant="h4">{stats.totalOut}</Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card sx={{ background: "#fee2e2", boxShadow: 1 }}>
                  <CardContent>
                    <Typography>MISMATCH Count</Typography>
                    <Typography variant="h4">{stats.mismatch}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* CHARTS */}
      {searched && data.length > 0 && (
        <Card sx={{ mb: 4, boxShadow: 3, borderRadius: "12px" }}>
          <CardContent>
            <div style={sectionHeaderStyle}>Visual Insights</div>

            <Grid container spacing={4} justifyContent="center">
              <Grid item xs={12} textAlign="center">
                <Typography sx={{ fontWeight: "600", mb: 1 }}>
                  IN vs OUT per SKU
                </Typography>

                <BarChart width={450} height={300} data={data}>
                  <XAxis dataKey="sku" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="totalIn" fill="#1d4ed8" />
                  <Bar dataKey="totalOut" fill="#dc2626" />
                </BarChart>
              </Grid>

              <Grid item xs={12} textAlign="center">
                <Typography sx={{ fontWeight: "600", mb: 1 }}>
                  Match vs Mismatch
                </Typography>

                <PieChart width={300} height={300} style={{ margin: "auto" }}>
                  <Pie data={pieData} dataKey="value" outerRadius={80}>
                    <Cell fill="#1d4ed8" />
                    <Cell fill="#dc2626" />
                  </Pie>
                </PieChart>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* NO DATA MESSAGE (2-second delay) */}
      {searched && data.length === 0 && showNoDataMessage && (
        <Card sx={{ mb: 4, padding: 3, textAlign: "center", borderRadius: 3 }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: "700", color: "red" }}
          >
            ❗ NO DATA FOUND FOR DATE: {date}
          </Typography>
        </Card>
      )}

      {/* TABLE */}
      {searched && data.length > 0 && (
        <Card sx={{ mb: 4, boxShadow: 3, borderRadius: "12px" }}>
          <CardContent>
            <div style={sectionHeaderStyle}>Reconciliation Table</div>

            <Box sx={{ overflowX: "auto" }}>
              <table width="100%" style={{ borderSpacing: 0 }}>
                <thead>
                  <tr style={{ background: "#f3f4f6" }}>
                    <th>SKU</th>
                    <th>IN</th>
                    <th>OUT</th>
                    <th>NET</th>
                    <th>Status</th>
                    <th>Reason</th>
                  </tr>
                </thead>

                <tbody>
                  {data.map((d, i) => (
                    <tr
                      key={i}
                      style={{
                        backgroundColor:
                          d.status === "MISMATCH" ? "#fee2e2" : "#dbeafe"
                      }}
                    >
                      <td>{d.sku}</td>
                      <td>{d.totalIn}</td>
                      <td>{d.totalOut}</td>
                      <td>{d.netStock}</td>

                      <td
                        style={{
                          fontWeight: "bold",
                          color: d.status === "MISMATCH" ? "red" : "blue"
                        }}
                      >
                        {d.status === "MISMATCH" ? "❌ MISMATCH" : "✅ MATCH"}
                      </td>

                      <td>{d.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>

            <Button
              fullWidth
              variant="contained"
              color="secondary"
              onClick={downloadReport}
              sx={{ mt: 2 }}
            >
              ⬇ Download Report
            </Button>
          </CardContent>
        </Card>
      )}

    </Container>
  );
}

export default App;