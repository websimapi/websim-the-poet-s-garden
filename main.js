import { GardenScene } from './GardenScene.js';
import { PoetAI } from './PoetAI.js';
import { MemoryBook } from './MemoryBook.js';

// Soft, I must consider how to start,
// This application's beating heart.

const gardenCanvas = document.getElementById('garden-canvas');
const plantBtn = document.getElementById('plant-btn');
const poemDisplay = document.getElementById('poem-display');
const poemText = document.getElementById('poem-text');
const closeBtn = document.getElementById('close-poem');
const loadingOverlay = document.getElementById('loading-overlay');

let garden;
let poet;
let memoryBook;
let audioContext;
let windBuffer;
let chimeBuffer;

async function init() {
    // Initialize the scene
    garden = new GardenScene(gardenCanvas);
    poet = new PoetAI();
    memoryBook = new MemoryBook();

    // Load Sounds
    await loadSounds();
    
    // Start ambient sound
    playAmbient();

    // Hide loader
    loadingOverlay.classList.add('fade-out');

    // Event Listeners
    plantBtn.addEventListener('click', onPlantSeed);
    closeBtn.addEventListener('click', closePoem);
    
    // Touch/Click for interaction
    window.addEventListener('pointerdown', (event) => {
        // Only trigger if not on UI
        if (event.target === gardenCanvas) {
            garden.checkIntersections(event.clientX, event.clientY, showPoem);
        }
    });
}

async function loadSounds() {
    // Basic WebAudio handling
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioContext();

    const fetchSound = async (url) => {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        return await audioContext.decodeAudioData(arrayBuffer);
    };

    try {
        windBuffer = await fetchSound('ambient_wind.mp3');
        chimeBuffer = await fetchSound('magic_chime.mp3');
    } catch (e) {
        console.warn("Sound failed to load, silence reigns.", e);
    }
}

function playSound(buffer, loop = false, vol = 1.0) {
    if (!audioContext || !buffer) return;
    if (audioContext.state === 'suspended') audioContext.resume();

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = vol;
    
    source.connect(gainNode);
    gainNode.connect(audioContext.destination);
    source.start(0);
}

function playAmbient() {
    // Wait for user interaction usually required, but we try
    document.addEventListener('click', () => {
        if (audioContext && audioContext.state === 'suspended') {
            audioContext.resume();
            playSound(windBuffer, true, 0.3);
        }
    }, { once: true });
}

async function onPlantSeed() {
    plantBtn.disabled = true;
    plantBtn.textContent = "Growing...";
    
    playSound(chimeBuffer, false, 0.6);

    const poemData = await poet.generatePoem();
    await garden.growFlower(poemData);
    
    memoryBook.addEntry('PLANT', { title: poemData.title || "Untitled Verse" });
    
    plantBtn.disabled = false;
    plantBtn.textContent = "Plant a Verse";
}

function showPoem(poemData) {
    poemText.textContent = poemData.text;
    poemDisplay.classList.remove('hidden');
    poet.speakPoem(poemData.text);
    
    memoryBook.addEntry('READ', { title: poemData.title || "Untitled Verse" });
}

function closePoem() {
    poemDisplay.classList.add('hidden');
    // Stop speaking? WebSim API doesn't expose stop easily, 
    // but the poem is short so it shall finish naturally.
}

// Start the journey
init();