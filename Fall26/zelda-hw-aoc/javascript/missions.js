function changeMap(selectedMap) {

    // Get all the map containers
    const maps = document.querySelectorAll(".map-container");

    // Hide every map container
    maps.forEach(map => {
        map.style.display = "none";
    });

    // Show the selected map container
    document.getElementById(selectedMap).style.display = "grid";
}