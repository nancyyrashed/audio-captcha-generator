let speech;
let highPassFilter;
let distortion;
let backgroundNoise;
let fft; 
let digits = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
let letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
let captchaText = [];
let generatedCaptcha = '';
let playButton, inputBox, submitButton, newCodeButton, statusMessage;
let soundEffect;
let isAudioPlaying = false;
let audioContext;

function setup() {
    try {
        // Create UI container first
        let container = createDiv('');
        container.id('captcha-container');
        container.style('font-family', 'Arial, sans-serif');
        container.style('display', 'grid');
        container.style('grid-template-columns', '1fr');
        container.style('gap', '10px');
        container.style('max-width', '400px');
        container.style('margin', '20px auto');
        container.style('padding', '20px');
        container.style('background-color', '#f9fafb');
        container.style('border-radius', '8px');
        container.style('box-shadow', '0 4px 6px rgba(0,0,0,0.1)');
        container.style('text-align', 'center');

        // Create canvas and parent it to the container
        let canvas = createCanvas(400, 100);
        canvas.parent(container); // Use the container object directly
        canvas.style('border-radius', '5px');
        canvas.style('margin', '10px auto');
        console.log('p5.js canvas created for visualization');

        
        // Initialize p5.Speech
        if (typeof p5.Speech === 'undefined') {
            throw new Error('p5.Speech library not loaded.');
        }
        speech = new p5.Speech();
        console.log('p5.Speech initialized');

        // Initialize high-pass filter
        highPassFilter = new p5.HighPass();
        highPassFilter.freq(400);
        highPassFilter.res(0.5);
        console.log('High-pass filter initialized');

        // Initialize distortion effect
        distortion = new p5.Distortion();
        console.log('Distortion effect initialized');

        // Load custom background noise audio file
        backgroundNoise = new p5.SoundFile('background-noise.mp3', () => {
            console.log('Custom background noise loaded');
        });

        // Initialize FFT for visualization
        fft = new p5.FFT(0.8, 64);
        fft.setInput();
        console.log('FFT initialized for visualization');

        // Create UI elements
        createElement('h2', 'Audio CAPTCHA').style('font-size', '1.5rem').style('font-weight', 'bold').parent(container);
        createP('Listen to the audio and type the code you hear (e.g., 1a2b3).').style('color', '#4b5563').parent(container);

        playButton = createButton('Play Code');
        playButton.style('padding', '10px 20px');
        playButton.style('font-size', '16px');
        playButton.style('background-color', '#10b981');
        playButton.style('color', 'white');
        playButton.style('border', 'none');
        playButton.style('border-radius', '5px');
        playButton.style('cursor', 'pointer');
        playButton.mouseOver(() => playButton.style('background-color', '#059669'));
        playButton.mouseOut(() => playButton.style('background-color', '#10b981'));
        playButton.mousePressed(playCaptcha);
        playButton.parent(container);

        newCodeButton = createButton('New Code');
        newCodeButton.style('padding', '10px 20px');
        newCodeButton.style('font-size', '16px');
        newCodeButton.style('background-color', '#ef4444');
        newCodeButton.style('color', 'white');
        newCodeButton.style('border', 'none');
        newCodeButton.style('border-radius', '5px');
        newCodeButton.style('cursor', 'pointer');
        newCodeButton.mouseOver(() => newCodeButton.style('background-color', '#dc2626'));
        newCodeButton.mouseOut(() => newCodeButton.style('background-color', '#ef4444'));
        newCodeButton.mousePressed(generateAndPlayCaptcha);
        newCodeButton.parent(container);

        inputBox = createInput('', 'text');
        inputBox.attribute('placeholder', 'Enter code (e.g., 1a2b3)');
        inputBox.style('padding', '8px');
        inputBox.style('font-size', '16px');
        inputBox.style('border', '1px solid #d1d5db');
        inputBox.style('border-radius', '5px');
        inputBox.style('width', '100%');
        inputBox.parent(container);

        submitButton = createButton('Submit');
        submitButton.style('padding', '10px 20px');
        submitButton.style('font-size', '16px');
        submitButton.style('background-color', '#3b82f6');
        submitButton.style('color', 'white');
        submitButton.style('border', 'none');
        submitButton.style('border-radius', '5px');
        submitButton.style('cursor', 'pointer');
        submitButton.mouseOver(() => submitButton.style('background-color', '#2563eb'));
        submitButton.mouseOut(() => submitButton.style('background-color', '#3b82f6'));
        submitButton.mousePressed(validateCaptcha);
        submitButton.parent(container);

        statusMessage = createP('Click "Play Code" to hear the CAPTCHA.');
        statusMessage.id('status-message');
        statusMessage.style('font-size', '16px');
        statusMessage.style('color', '#1f2937');
        statusMessage.parent(container);

        // Generate initial CAPTCHA without playing
        generateCaptcha();
        console.log('UI and CAPTCHA initialized');
    } catch (error) {
        console.error('Setup error:', error.message);
        // Only update statusMessage if it exists
        if (statusMessage) {
            statusMessage.elt.innerHTML = 'Error loading CAPTCHA. Check console for details.';
            statusMessage.style('color', '#dc2626');
        }
    }
}

function generateCaptcha() {
    try {
        captchaText = [];
        for (let i = 0; i < 5; i++) {
            if (i % 2 === 0) {
                let digit = floor(random(10));
                captchaText.push(digits[digit]);
            } else {
                captchaText.push(random(letters));
            }
        }
        generatedCaptcha = captchaText.map((char, i) => i % 2 === 0 ? digits.indexOf(char) : char).join('');
        inputBox.value('');
        console.log('Generated CAPTCHA:', generatedCaptcha);
    } catch (error) {
        console.error('Generate CAPTCHA error:', error.message);
        statusMessage.elt.innerHTML = 'Error generating CAPTCHA. Check console.';
        statusMessage.style('color', '#dc2626');
    }
}

function playCaptcha() {
    try {
        console.log('Starting playCaptcha, current CAPTCHA:', captchaText.join(' '));
        statusMessage.elt.innerHTML = 'Playing audio...';
        statusMessage.style('color', '#1f2937');
        isAudioPlaying = true;
        
        // Ensure background noise is loaded and play it again
        backgroundNoise.play(); // Start custom background noise
        backgroundNoise.setVolume(0.05); // Low volume for background noise
        
        setTimeout(() => {
            speech.setRate(0.7); // Slightly slower to keep a robotic feel
            speech.setPitch(1.4); // A bit higher to keep an alien-like tone without being too high
            highPassFilter.freq(400);
            speech.speak(captchaText.join(' '));
            // Stop background noise once the speech finishes
            speech.onEnd = () => {
                backgroundNoise.stop(); // Stop background noise when speech finishes
                isAudioPlaying = false;
            };
            statusMessage.elt.innerHTML = 'Audio played. Enter the code you hear.';
            statusMessage.style('color', '#1f2937');
            console.log('Playing CAPTCHA:', captchaText.join(' '));
        }, 500);

        // Animate play button
        playButton.style('animation', 'pulse 0.5s ease-in-out 2');
        setTimeout(() => playButton.style('animation', 'none'), 1000);
    } catch (error) {
        console.error('Play error:', error.message);
        statusMessage.elt.innerHTML = 'Error playing audio. Check console.';
        statusMessage.style('color', '#dc2626');
        isAudioPlaying = false;
    }
}

function generateAndPlayCaptcha() {
    try {
        console.log('Starting generateAndPlayCaptcha');
        generateCaptcha();
        statusMessage.elt.innerHTML = 'Playing new audio...';
        statusMessage.style('color', '#1f2937');
        isAudioPlaying = true;
        
        // Ensure background noise is loaded and play it again
        backgroundNoise.play(); // Start custom background noise
        backgroundNoise.setVolume(0.05); // Low volume for background noise
        
        setTimeout(() => {
            speech.setRate(0.7); // Slightly slower to keep a robotic feel
            speech.setPitch(1.4); // A bit higher to keep an alien-like tone without being too high
            highPassFilter.freq(400);
            speech.speak(captchaText.join(' '));
            // Stop background noise once the speech finishes
            speech.onEnd = () => {
                backgroundNoise.stop(); // Stop background noise when speech finishes
                isAudioPlaying = false;
            };
            statusMessage.elt.innerHTML = 'New audio played. Enter the code you hear.';
            statusMessage.style('color', '#1f2937');
            console.log('Playing new CAPTCHA:', captchaText.join(' '));
        }, 500);

        // Animate new code button
        newCodeButton.style('animation', 'pulse 0.5s ease-in-out 2');
        setTimeout(() => newCodeButton.style('animation', 'none'), 1000);
    } catch (error) {
        console.error('Generate and play error:', error.message);
        statusMessage.elt.innerHTML = 'Error generating or playing CAPTCHA. Check console.';
        statusMessage.style('color', '#dc2626');
        isAudioPlaying = false;
    }
}


function validateCaptcha() {
    try {
        console.log('Starting validateCaptcha');
        let userInput = inputBox.value().toLowerCase().trim();
        console.log('User input:', userInput, 'Expected:', generatedCaptcha);

        if (!userInput) {
            statusMessage.elt.innerHTML = 'Please enter a code.';
            statusMessage.style('color', '#dc2626');
            console.log('Empty input');
            return;
        }
        if (!/^[0-9a-z]+$/.test(userInput)) {
            statusMessage.elt.innerHTML = 'Please enter only digits and letters.';
            statusMessage.style('color', '#dc2626');
            console.log('Invalid input:', userInput);
            return;
        }

        if (userInput === generatedCaptcha) {
            statusMessage.elt.innerHTML = 'Correct! CAPTCHA passed.';
            statusMessage.style('color', '#059669');
            console.log('CAPTCHA validated:', userInput);
        } else {
            statusMessage.elt.innerHTML = 'Incorrect. Try again.';
            statusMessage.style('color', '#dc2626');
            console.log('Incorrect input:', userInput, 'Expected:', generatedCaptcha);
        }
    } catch (error) {
        console.error('Validation error:', error.message);
        statusMessage.elt.innerHTML = 'Error validating input. Check console.';
        statusMessage.style('color', '#dc2626');
    }
}

function draw() {
  try {
    background('#f9fafb'); // Match container background
    if (isAudioPlaying) {
      // Get frequency spectrum data
      let spectrum = fft.analyze();
      noFill();
      stroke('#10b981'); // Match play button color
      strokeWeight(2);

      // Draw bars for frequency spectrum
      let barWidth = width / 20; // Use 32 bars for a cleaner look
      for (let i = 0; i < 32; i++) {
        let amp = spectrum[i * 2]; // Sample every 2nd bin for 32 bars
        let x = i * barWidth;
        let barHeight = map(amp, 0, 255, 0, height); // Map amplitude to canvas height
        line(x, height, x, height - barHeight); // Draw vertical bar
      }
    } else {
      // Display a static line when no audio is playing
      stroke('#d1d5db'); // Corrected color
      strokeWeight(1);
      line(0, height / 2, width, height / 2);
    }

    // Add CSS animation for button pulse
    let style = select('style');
    if (!style) {
      style = createElement('style');
      style.html(`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `);
    }
  } catch (error) {
    console.error('Draw error:', error.message);
  }
}