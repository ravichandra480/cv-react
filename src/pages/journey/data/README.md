# Globe map data

`countries-india-official.json` (TopoJSON, object `countries`, ids = ISO 3166-1 numeric) is used by the
journey globe. It depicts India's boundaries as per the **official map of the Government of India**:
the whole of Jammu & Kashmir and Ladakh (incl. Gilgit-Baltistan, Aksai Chin, Siachen and the
Shaksgam Valley) and Arunachal Pradesh are part of India.

## Sources

| Layer | Source | Licence |
| --- | --- | --- |
| India | [`india-soi.geojson`](https://github.com/datameet/maps/blob/master/Country/india-soi.geojson) — dissolved from Survey of India / Census of India data, by the [DataMeet](http://datameet.org/) community | CC BY-SA 2.5 / ODbL — attribution shown on the site |
| All other countries | [Natural Earth](https://www.naturalearthdata.com/) `ne_10m_admin_0_countries_ind` (India point-of-view) | Public domain |

## How it was built

With [mapshaper](https://github.com/mbloch/mapshaper) 0.7.86 — India's outline is cut out of every
neighbouring country so no foreign boundary overlaps Indian territory:

```sh
mapshaper \
  -i ne_10m_admin_0_countries_ind.geojson name=world \
  -i india-soi.geojson name=india \
  -each 'id="356"; NAME="India"' target=india \
  -filter-fields id,NAME target=india \
  -simplify 1.2% keep-shapes target=india \
  -filter 'ADM0_A3 !== "IND"' target=world \
  -each 'id = String(ISO_N3_EH)' target=world \
  -filter-fields id,NAME target=world \
  -simplify 1.5% keep-shapes target=world \
  -erase india target=world \
  -merge-layers target=world,india name=countries force \
  -clean \
  -o countries-india-official.json format=topojson id-field=id quantization=100000
```

Verified with `d3-geo`'s `geoContains`: Gilgit, Muzaffarabad, Skardu, Aksai Chin, Siachen, Shaksgam,
Srinagar, Leh and Tawang all fall inside India and outside Pakistan/China.
