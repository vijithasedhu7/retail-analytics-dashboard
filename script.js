let rawData = [];
let salesChart, categoryChart;

document.getElementById("fileInput").addEventListener("change", function(e) {
  Papa.parse(e.target.files[0], {
    header: true,
    complete: function(results) {
      rawData = results.data;
      populateFilter();
      updateDashboard();
    }
  });
});

function populateFilter() {
  let categories = [...new Set(rawData.map(r => r.Category))];
  let select = document.getElementById("categoryFilter");

  categories.forEach(cat => {
    let option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    select.appendChild(option);
  });
}

document.getElementById("categoryFilter").addEventListener("change", updateDashboard);

function updateDashboard() {
  let selected = document.getElementById("categoryFilter").value;

  let start = document.getElementById("startDate").value;
  let end = document.getElementById("endDate").value;

  let filtered = rawData.filter(r => {
    return (!selected || r.Category === selected) &&
         (!start || r.Date >= start) &&
         (!end || r.Date <= end);
                });

  let sales = filtered.map(r => +r.Sales);
  let dates = filtered.map(r => r.Date);

  let total = sales.reduce((a,b)=>a+b,0);
  document.getElementById("totalSales").innerText = total.toFixed(2);
  document.getElementById("avgSales").innerText = (total/sales.length).toFixed(2);

  drawSalesChart(dates, sales);
  drawCategoryChart(filtered);
  drawForecastChart(filtered);
}

function drawSalesChart(labels, data) {
  if (salesChart) salesChart.destroy();

  salesChart = new Chart(document.getElementById("salesChart"), {
    type: "line",
    data: {
      labels: labels,
      datasets: [{ label: "Sales Trend", data: data }]
    }
  });
}

function drawCategoryChart(data) {
  if (categoryChart) categoryChart.destroy();

  let map = {};
  data.forEach(r => {
    map[r.Category] = (map[r.Category] || 0) + +r.Sales;
  });

  categoryChart = new Chart(document.getElementById("categoryChart"), {
    type: "bar",
    data: {
      labels: Object.keys(map),
      datasets: [{ label: "Category Sales", data: Object.values(map) }]
    }
  });
}
function drawForecastChart(data) {
  let x = data.map((_, i) => i);
  let y = data.map(r => +r.Sales);

  let n = x.length;
  let sumX=0, sumY=0, sumXY=0, sumXX=0;

  for(let i=0;i<n;i++){
    sumX+=x[i];
    sumY+=y[i];
    sumXY+=x[i]*y[i];
    sumXX+=x[i]*x[i];
  }

  let slope = (n*sumXY - sumX*sumY) / (n*sumXX - sumX*sumX);
  let intercept = (sumY - slope*sumX)/n;

  let forecast = x.map(i => slope*i + intercept);

  new Chart(document.getElementById("forecastChart"), {
    type: "line",
    data: {
      labels: data.map(r => r.Date),
      datasets: [
        { label: "Actual", data: y },
        { label: "Forecast", data: forecast }
      ]
    }
  });
}