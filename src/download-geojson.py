#!/usr/bin/env python3

import os
import sys
import json
import logging
import time
import requests

import geopandas as gpd
from datetime import datetime
from shapely.geometry import shape
from shapely.geometry import Polygon
from shapely import wkt
from shapely.geometry import JOIN_STYLE

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Configuration
API_URL = "https://deepstatemap.live/api/history/last"
OUTPUT_DIR = "./data/geojson-invasion"
JS_DIR = "./js"
MAX_RETRIES = 3
RETRY_DELAY = 5  # seconds

icon_keys = [
    "regiment", 
    "battalion", 
    "brigade", 
    "division", 
    "army", 
    "corps",
    "unit",
    "squad"
]

def make_api_request():
    """Make a request to the API and return the JSON response."""
    api_url = f"https://deepstatemap.live/api/history/last"

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1; Microsoft; RM-1152) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/52.0.2743.116 Mobile Safari/537.36 Edge/15.15254"
    }
    
    for attempt in range(MAX_RETRIES):
        try:
            response = requests.get(api_url, headers=headers, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            logger.warning(f"API request failed (attempt {attempt + 1}/{MAX_RETRIES}): {e}")
            if attempt < MAX_RETRIES - 1:
                logger.info(f"Retrying in {RETRY_DELAY} seconds...")
                time.sleep(RETRY_DELAY)
            else:
                logger.error("All API request attempts failed.")
                sys.exit(1)


def process_data(data):
    """Process the API response data."""

    geo_list = []
    for f in data['map']['features']:
        geom = f['geometry']
        name = f['properties']['name']
        
        # Split the name by '///' and take part 1 (English name)
        parts = name.split('///')
        display_name = parts[1].strip() if len(parts) > 1 else name
        
        new_feature = {
            "name": display_name,
            "geometry": wkt.loads(
                wkt.dumps(shape(geom), output_dimension=2)
            )
        }

        geo_list.append(new_feature)
        
    icons_dict = {}
    seen_names = set()
    for item in geo_list:
        name_lower = item['name'].lower()
        if any(keyword in name_lower for keyword in icon_keys):
            if name_lower not in seen_names:
                # Extract coordinates from Point geometry
                geom = item["geometry"]
                if hasattr(geom, 'geom_type') and geom.geom_type == 'Point':
                    coords = geom.coords
                    if coords is not None:
                        icons_dict[item['name']] = list(coords)
                seen_names.add(name_lower)
    
    return geo_list, icons_dict


def create_geodataframe(geo_list):
    """Create a GeoDataFrame from the processed data."""
    raw_gdf = gpd.GeoDataFrame(geo_list).set_crs(4326)
    
    mask = raw_gdf.geometry.apply(lambda x: isinstance(x, Polygon))
    polygon_gdf = raw_gdf[mask]
    
    filtered_gdf = polygon_gdf[polygon_gdf['name'].isin(['CADR and CALR', 'Occupied', 'Occupied Crimea'])].reset_index()
    filtered_gdf_liberated = polygon_gdf[polygon_gdf['name'].isin(['Liberated', 'Liberated at 31.03 - 02.04', 'Liberated at 23.03', 'Liberated at 16.03 -17.03', 'Liberated at 31.03', 'Liberated at 27.03-31.03'])].reset_index()
    
    merged_gdf = gpd.GeoSeries(filtered_gdf.union_all(), crs=4326)
    merged_gdf_liberated = gpd.GeoSeries(filtered_gdf_liberated.union_all(), crs=4326)
    
    # Applying buffer to remove union artifacts
    eps = 0.000009

    deartifacted_gdf = (
        merged_gdf
        .buffer(eps, 1, join_style=JOIN_STYLE.mitre)
        .buffer(-eps, 1, join_style=JOIN_STYLE.mitre)
        )
    deartifacted_gdf_liberated = (
        merged_gdf_liberated
        .buffer(eps, 1, join_style=JOIN_STYLE.mitre)
        .buffer(-eps, 1, join_style=JOIN_STYLE.mitre)
        )
    
    return deartifacted_gdf, deartifacted_gdf_liberated


def save_to_js(gdf, output_dir, filename):
    """Save GeoDataFrame as a JavaScript variable assignment."""
    # Convert to GeoJSON dict
    geojson = json.loads(gdf.to_json())

    # Create JS content
    js_content = f"// {filename}.js - Auto-generated from DeepState API\n"
    js_content += f"// {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n"
    if filename.endswith("_liberated"):
        js_content += f"window.deepStateMap_liberated = {json.dumps(geojson, indent=2)};\n"
    else:
        js_content += f"window.deepStateMap = {json.dumps(geojson, indent=2)};\n"

    # Write to file
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, f"{filename}.js")
    with open(output_path, 'w') as f:
        f.write(js_content)
    logger.info(f"Exported JS to {output_path}")
    return output_path


def main():

    OUTPUT_FILENAME = f"deepstatemap_data_latest"

    # Ensure output directory exists
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Make API request
    logger.info("Making API request...")
    raw_data = make_api_request()
    
    # Process data
    logger.info("Processing data...")
    processed_data, icons_data = process_data(raw_data)

    # Save icons data to JSON file
    ICONS_DIR = "./data/enemy_positions"
    os.makedirs(ICONS_DIR, exist_ok=True)
    icons_output_path = os.path.join(ICONS_DIR, "enemy_positions_latest.json")
    with open(icons_output_path, 'w') as f:
        json.dump(icons_data, f, indent=2)
    logger.info(f"Exported icons data to {icons_output_path}")
    
    # Create GeoDataFrame
    logger.info("Creating GeoDataFrame...")
    gdf, gdf_liberated = create_geodataframe(processed_data)
    
    # Export as GeoJSON
    output_path = os.path.join(OUTPUT_DIR, OUTPUT_FILENAME + ".geojson")
    logger.info(f"Exporting data to {output_path}...")
    gdf.to_file(output_path, driver="GeoJSON")
    # Export as JavaScript
    save_to_js(gdf, JS_DIR, OUTPUT_FILENAME)
    save_to_js(gdf_liberated, JS_DIR, OUTPUT_FILENAME + "_liberated")

    logger.info("Data update completed successfully.")

if __name__ == "__main__":
    main()