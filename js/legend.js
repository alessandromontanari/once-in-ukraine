document.addEventListener('DOMContentLoaded', function() {
    if (window.map) {
        var legend = L.control({ position: "topright" });

        // Icon configuration - matches the types from enemy-icons.js
        const iconConfig = [
            { type: 'infantry', label: 'Infantry', size: 20 },
            { type: 'tank', label: 'Tank', size: 25 },
            { type: 'parachute', label: 'Paratroopers', size: 20 },
            { type: 'special_forces', label: 'Special Forces', size: 20 },
            { type: 'artillery', label: 'Artillery', size: 20 },
            { type: 'anchor', label: 'Marines', size: 20 },
            { type: 'engineer', label: 'Engineers', size: 20 },
            { type: 'binoculars', label: 'Recon', size: 20 },
            { type: 'air', label: 'Air Units', size: 22 },
            { type: 'shield_rosguard', label: 'Rosguard', size: 20 },
            { type: 'reserve', label: 'BARS', size: 20 },
            { type: 'volunteer', label: 'Volunteers', size: 20 },
            { type: 'shield', label: 'Combined Arms', size: 20 },
            { type: 'infantry_fighting_vehicle', label: 'IFV', size: 20 }
        ];

        legend.onAdd = function(map) {
            var div = L.DomUtil.create("div", "legend");
            div.style.background = 'white';
            div.style.padding = '8px';
            div.style.borderRadius = '4px';
            div.style.boxShadow = '0 0 10px rgba(0,0,0,0.2)';
            div.style.fontSize = '12px';

            div.innerHTML = "<h4 style='margin: 0 0 8px 0;'>Legend</h4>";

            // Terrain section
            div.innerHTML += '<div style="margin-bottom: 8px; font-weight: bold;">Forces positions:</div>';
            const warUpdatesItems = [
                { color: '#ee6b6e', label: 'Occupied' },
                { color: '#023e84', label: 'Liberated' },
            ];

            warUpdatesItems.forEach(item => {
                div.innerHTML += `
                    <div style="display: flex; align-items: center; margin-bottom: 4px;">
                        <i style="background: ${item.color}; width: 18px; height: 18px; display: inline-block; border: 1px solid #666;"></i>
                        <span style="margin-left: 6px;">${item.label}</span>
                    </div>
                `;
            });

            // Enemy units section
            div.innerHTML += '<div style="margin: 8px 0 4px 0; font-weight: bold;">Enemy Units:</div>';

            iconConfig.forEach(({ type, label, size }) => {
                try {
                    // Use the createIconSvg function from enemy-icons.js
                    const svg = createIconSvg(type, size, 0, false, false);
                    div.innerHTML += `
                        <div style="display: flex; align-items: center; margin-bottom: 4px;">
                            ${svg}
                            <span style="margin-left: 6px;">${label}</span>
                        </div>
                    `;
                } catch (e) {
                    console.warn(`Could not create icon for ${type}:`, e);
                }
            });

            return div;
        };

        legend.addTo(window.map);
    }
});
