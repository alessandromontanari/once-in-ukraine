document.addEventListener('DOMContentLoaded', function() {
    if (window.map && window.deepStateMap_liberated) {
        L.geoJSON(window.deepStateMap_liberated, {
            style: function() {
                return {
                    color: '#023e84',       // Blue for liberated Ukraine
                    weight: 1,
                    fillOpacity: 0.4,
                    fillColor: '#023e84'
                };
            }
        }).addTo(window.map);
    }
});