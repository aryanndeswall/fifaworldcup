import assert from 'assert';

async function runTests() {
  console.log('Running Mapbox and react-map-gl dependency import tests...');

  // Import mapbox-gl
  console.log('Importing mapbox-gl...');
  const mapboxgl = await import('mapbox-gl');
  assert.ok(mapboxgl, 'mapbox-gl should be imported successfully');
  console.log('mapbox-gl imported successfully.');

  // Import react-map-gl/mapbox
  console.log('Importing react-map-gl/mapbox...');
  const reactMapGl = await import('react-map-gl/mapbox');
  assert.ok(reactMapGl, 'react-map-gl/mapbox should be imported successfully');
  assert.ok(reactMapGl.Marker, 'react-map-gl/mapbox Marker should be defined');
  assert.ok(reactMapGl.Source, 'react-map-gl/mapbox Source should be defined');
  assert.ok(reactMapGl.Layer, 'react-map-gl/mapbox Layer should be defined');
  console.log('react-map-gl/mapbox imported successfully.');

  console.log('All map dependency tests passed successfully!');
}

runTests().catch(err => {
  console.error('Map dependency tests failed:', err);
  process.exit(1);
});
