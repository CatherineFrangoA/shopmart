
let categoryChart = null;
let orderChart = null;
let cityChart = null;


// CREATE CHART FUNCTION

function createChart(canvasId, chartType, labels, values, label) {

    const canvas = document.getElementById(canvasId);

    return new Chart(canvas, {

        type: chartType,

        data: {

            labels: labels,

            datasets: [{

                label: label,

                data: values,

                backgroundColor: [
                    "#4285F4",
                    "#34A853",
                    "#FBBC05",
                    "#EA4335",
                    "#9334E6",
                    "#17A2B8"
                ],

                borderColor: "#ffffff",

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}


// DISPLAY RECENT ORDERS

function displayRecentOrders(orders) {

    const tableBody = document.getElementById("recentOrdersBody");

    tableBody.innerHTML = "";

    if (!orders || orders.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="3">No recent orders found</td>
            </tr>
        `;

        return;

    }

    orders.forEach(order => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = order.order_id;

        const customerCell = document.createElement("td");
        customerCell.textContent = order.customer_name;

        const statusCell = document.createElement("td");
        statusCell.textContent = order.status;

        row.appendChild(idCell);
        row.appendChild(customerCell);
        row.appendChild(statusCell);

        tableBody.appendChild(row);

    });

}


// LOAD DASHBOARD DATA

async function loadDashboard() {

    try {

        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Dashboard API failed: " + response.status);
        }

        const data = await response.json();


        // TOTAL CUSTOMERS

        document.getElementById("customers").textContent =
            data.total_customers;


        // TOTAL PRODUCTS

        document.getElementById("products").textContent =
            data.total_products;


        // TOTAL ORDERS

        document.getElementById("orders").textContent =
            data.total_orders;


        // TOTAL SALES

        document.getElementById("sales").textContent =
            "₹" + Number(data.total_sales).toLocaleString("en-IN");


        // PRODUCTS BY CATEGORY

        if (categoryChart) {
            categoryChart.destroy();
        }

        categoryChart = createChart(

            "categoryData",

            "bar",

            data.categories.map(item => item.category_name),

            data.categories.map(item => item.total_products),

            "Total Products"

        );


        // ORDERS BY STATUS

        if (orderChart) {
            orderChart.destroy();
        }

        orderChart = createChart(

            "orderData",

            "doughnut",

            data.order_status.map(item => item.status),

            data.order_status.map(item => item.total_orders),

            "Total Orders"

        );


        // CUSTOMERS BY CITY

        if (cityChart) {
            cityChart.destroy();
        }

        cityChart = createChart(

            "cityData",

            "pie",

            data.customers_by_city.map(item => item.city),

            data.customers_by_city.map(item => item.total_customers),

            "Total Customers"

        );


        // RECENT ORDERS

        displayRecentOrders(data.recent_orders);


        console.log("ShopMart Dashboard Loaded Successfully!");

    }

    catch (error) {

        console.error("Dashboard Error:", error);

        document.getElementById("recentOrdersBody").innerHTML = `
            <tr>
                <td colspan="3">Unable to load dashboard data</td>
            </tr>
        `;

    }

}


// SEARCH RECENT ORDERS

document.getElementById("searchInput").addEventListener("input", function () {

    const searchValue = this.value.toLowerCase();

    const rows = document.querySelectorAll("#recentOrdersBody tr");

    rows.forEach(row => {

        const rowText = row.textContent.toLowerCase();

        row.style.display = rowText.includes(searchValue) ? "" : "none";

    });

});


// RUN DASHBOARD

loadDashboard();
