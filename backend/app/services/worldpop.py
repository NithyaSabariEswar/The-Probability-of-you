import math
import httpx

BASE = "https://api.worldpop.org/v3"

def circle_geojson(lat, lon, radius_km, points=72):
    angular = radius_km / 6371.0088
    lat1, lon1 = math.radians(lat), math.radians(lon)
    ring = []
    for i in range(points):
        bearing = 2 * math.pi * i / points
        lat2 = math.asin(math.sin(lat1)*math.cos(angular) + math.cos(lat1)*math.sin(angular)*math.cos(bearing))
        lon2 = lon1 + math.atan2(math.sin(bearing)*math.sin(angular)*math.cos(lat1), math.cos(angular)-math.sin(lat1)*math.sin(lat2))
        ring.append([math.degrees(lon2), math.degrees(lat2)])
    ring.append(ring[0])
    return {"type":"Polygon", "coordinates":[ring]}

async def fetch_population(lat, lon, radius_km, min_age, max_age, partner_genders):
    # WorldPop age-sex product currently exposes female and male estimates only.
    sexes = sorted(({"female" if g == "woman" else "male" for g in partner_genders if g in ("woman", "man")}))
    if not sexes:
        return {"total_population":0, "partner_population":0, "data_year":2026, "data_source":"WorldPop Global2", "note":"WorldPop does not publish a non-binary population category; no count is inferred for this selection."}
    geojson = circle_geojson(lat, lon, radius_km)
    async with httpx.AsyncClient(timeout=45) as client:
        responses = []
        for sex in sexes:
            r = await client.post(f"{BASE}/agesex", json={"geojson":geojson,"year":2026,"age_range":[min_age,max_age],"sex":sex})
            r.raise_for_status()
            responses.append(r.json())
    total = max((x.get("total_population_all", 0) for x in responses), default=0)
    selected = sum(x.get("total_population", 0) for x in responses)
    return {"total_population":round(total),"partner_population":round(selected),"data_year":responses[0].get("data_year",2026),"data_source":responses[0].get("data_source","WorldPop Global2"),"note":"WorldPop's age-sex data contains female and male categories only; it does not provide non-binary or orientation counts."}
