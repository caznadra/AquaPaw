import mqtt from ""
Chart.register(ChartDataLabels);
    const ctx = document.getElementById("myChart");
    const myType = "doughnut";
    const minValue = 0;
    const maxValue = 450;
    const currentValue = 230;
    const myLabels = ["Dagligt intag", "Kvar till mål"];
    const myValues = [currentValue - minValue, maxValue - currentValue];
    const myChartConfig = {
      type: myType,
      data: {
        labels: myLabels,
        datasets: [{
          data: myValues,
          backgroundColor: ["#F194B4", "#E5E1DD"]
        }]
      },
      options: {
        plugins: {
          title: {
            display: true,
            text: "Dagsintag",
            color: "#003844",
            font: {
              family: "Arial",
              size: 14,
            }
          },
          legend: {
            display: false,
            labels: {
              color: "#003844",
              font: {
                family: "Arial",
                size: 10
              }
            }
          },
          tooltip: {
            filter: (item) => item.dataIndex === 0,
            titleFont: {
              family: "Arial",
            },
            bodyFont: {
              family: "Arial"
            }
          },
          datalabels: {
            anchor: "center",
            align: "center",
            color: "#fff",
            font: {
              family: "Arial",
              weight: "bold"
            },
            formatter: (value, context) => context.dataIndex === 0 ? `${value} ml` : ""
          }
        }
      }
    };
    new Chart(ctx, myChartConfig);