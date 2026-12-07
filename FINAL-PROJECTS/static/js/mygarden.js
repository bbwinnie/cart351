"use strict";

/**
 * My Garden
 * Display the current visitor's emotion history
 * as a growing pixel plant.
 */


let grassImg;
let flowerImages = [];

function preload() {

    grassImg = loadImage("/static/image/grass.png");

    flowerImages = {
        Happy: loadImage("/static/image/happy.png"),
        Sad: loadImage("/static/image/sad.png"),
        Anxious: loadImage("/static/image/anxious.png"),
        Calm: loadImage("/static/image/calm.png"),
        Angry: loadImage("/static/image/angry.png"),
        Hopeful: loadImage("/static/image/hopeful.png"),
    }
}

/**
 * SETUP 
 * create the canvas inside the garden container
*/
function setup() {

    //get the garden container from HTML
    let garden = document.getElementById("p5gardenCanvas");

    //create a canvas with the same size as the container
    let canvas = createCanvas(garden.clientWidth, garden.clientHeight);

    //place the canvas inside the garden container
    canvas.parent("p5gardenCanvas");

    noSmooth();

    //watch for changes in the garden container size
    const observer = new ResizeObserver(function () {

        //resize the canvas only when the container size changes
        if (width !== garden.clientWidth || height !== garden.clientHeight) {

            //resize the canvas
            resizeCanvas(garden.clientWidth, garden.clientHeight);

        }

    })

    //start observing the garden
    observer.observe(garden);

}

/**
 * Draw
 * Draw the garden and flower
 */
function draw() {

    background('#f6f3e9');

    drawGrass();


}

/**
 * draw grass
 */
function drawGrass() {

    let tileSize = 64;

    for (let x = 0; x < width; x += tileSize) {
        for (let y = 0; y < height; y += tileSize) {
            image(grassImg, x, y, tileSize, tileSize);
        }
    }

    image(flowerImages.Happy, width / 2 - 32, height / 2 - 32, 64, 64);
}


