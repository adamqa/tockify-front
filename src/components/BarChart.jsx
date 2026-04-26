import { ResponsiveBar } from '@nivo/bar';
import { useTheme } from '@mui/material';
import { tokens } from '../theme';

const BarChart = ({ isDashboard = false, data: externalData }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  // Transform external data for Nivo
  const chartData = externalData ? externalData.zones.map((zone, index) => ({
    zone: zone,
    "Used": externalData.used[index],
    "Available": externalData.available[index]
  })) : [];

  if (!chartData.length) {
    return <div>Loading chart...</div>;
  }

  return (
    <ResponsiveBar
      data={chartData}
      theme={{
        axis: {
          domain: { line: { stroke: colors.grey[100] } },
          legend: { text: { fill: colors.grey[100] } },
          ticks: { text: { fill: colors.grey[100] } },
        },
        legends: { text: { fill: colors.grey[100] } },
      }}
      keys={["Used", "Available"]}
      indexBy="zone"
      margin={{ top: 50, right: 130, bottom: 50, left: 60 }}
      padding={0.3}
      valueScale={{ type: 'linear' }}
      indexScale={{ type: 'band', round: true }}
      colors={[colors.greenAccent[500], colors.blueAccent[500]]}
      borderColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
      axisTop={null}
      axisRight={null}
      axisBottom={{
        tickSize: 5,
        tickPadding: 5,
        tickRotation: 0,
        legend: isDashboard ? undefined : 'Zone',
        legendPosition: 'middle',
        legendOffset: 32,
      }}
      axisLeft={{
        tickSize: 5,
        tickPadding: 5,
        tickRotation: 0,
        legend: isDashboard ? undefined : 'Capacity',
        legendPosition: 'middle',
        legendOffset: -40,
      }}
      labelSkipWidth={12}
      labelSkipHeight={12}
      labelTextColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
      legends={[
        {
          dataFrom: 'keys',
          anchor: 'bottom-right',
          direction: 'column',
          justify: false,
          translateX: 120,
          translateY: 0,
          itemsSpacing: 2,
          itemWidth: 100,
          itemHeight: 20,
          itemDirection: 'left-to-right',
          itemOpacity: 0.85,
          symbolSize: 20,
          effects: [{ on: 'hover', style: { itemOpacity: 1 } }],
        },
      ]}
      role="application"
      ariaLabel="Storage capacity bar chart"
      barAriaLabel={e => `${e.id}: ${e.formattedValue} in zone: ${e.indexValue}`}
    />
  );
};

export default BarChart;