# Navigation Map – Design Notes

The `03_Navigation_Graph.png` is a planning graph, not a final road spline or navigation mesh.

- Nodes 1–17 correspond to the master campus IDs.
- Lines represent intended walkable connections, not exact road geometry.
- Bake the engine navigation mesh from final walkable geometry.
- Add navigation areas for stairs, ramps, indoor corridors and restricted zones.
- Put waypoint triggers at junctions, entrances and mission destinations.
- Connect bus parking using a pedestrian crossing; do not route players through bus-only bays.
- Validate player and NPC routes after the greybox is built.
