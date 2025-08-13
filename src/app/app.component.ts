import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { addSessionIdToTracker, checkIfNeighbours, checkIfSolved, clearLocalStorage, getLocalStorage, getSolved, localStorageSessionCountKey, makeid, removeSessionIdToTracker, sessionNumberToImagePart, sessionNumberToImagePositionPart, setLocalStorage, updateCurrentPosition } from '../services/services';
import JSConfetti from 'js-confetti'
import DisableDevtool from 'disable-devtool';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  styleUrl: './app.component.scss',
  template: `<div class="container" id='container'>
    <div class="title" *ngIf="!showImage"> <img src="../assets/hatch.png" class="fade"/></div>
    <div id="fakeLoadingBar" class="loading-icon" *ngIf="!showImage">
      <div class="circle"></div>
      <div class="circle"></div>
      <div class="circle"></div>
    </div>

    <img *ngIf="showImage" [src]="imageUrl" [ngClass]="positionalClass" id="image"/>

    <div *ngIf="!showImage" id='help'>
      <a href="mailto:office@hatch.be?subject=You guys are awesome!" title="You guys are awesome!">HELP</a>
    </div>
    <div *ngIf="!showImage">
      <button id='dynamicButton' >Click me!</button>
    </div>
  </div>`
})
export class AppComponent implements OnInit {
  public currentAppId: string;
  public imageUrl: string | undefined;
  public showImage: boolean = window.innerHeight <= 700 && window.innerWidth <= 700;
  public positionalClass: string | undefined;
  public solved: boolean = false;
  public jsConfetti = new JSConfetti()
  public misdirectionMessages: string[] = [
    "You just missed it",
    "1. Think small, very small!",
    "Not quite there yet",
    "Almost had it",
    "Keep searching",
    "2. Think outside the box!",
    "One more step",
    "Try again",
    "Not the right time",
    "Look closer",
    "3. Find all pieces!",
    "Timing is everything",
    "Hold on a bit more",
    "Don't give up",
    "Close, but not quite",
    "Give it another shot",
    "The answer is elusive",
    "Keep your focus",
    "It's right around the corner",
  ];
  

  constructor() {
    this.currentAppId = makeid(10);
    addSessionIdToTracker(this.currentAppId)
    this.imageUrl = sessionNumberToImagePart(this.currentAppId)
    this.positionalClass = sessionNumberToImagePositionPart(this.currentAppId)
    this.tick();
  }
  public tick() {
    updateCurrentPosition(this.currentAppId);
    checkIfNeighbours(this.currentAppId);
    checkIfSolved(this.currentAppId);
    this.solved = getSolved()
    if (this.solved) {
      this.jsConfetti.addConfetti()
      this.jsConfetti.clearCanvas
    }
      setTimeout(() => this.tick(), 1000)
    
  }

  public ngOnInit(): void {
    DisableDevtool({url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'});

    this.getRandomMessage();
    const x = this.currentAppId;
    window.onbeforeunload = function (e) {
      window.onunload = function () {
        removeSessionIdToTracker(x)
      }
      return undefined;
    };

    window.onresize = () => {
      this.showImage = window.innerHeight <= 700 && window.innerWidth <= 700
    }

    document.addEventListener('contextmenu', function(e) {
      e.preventDefault();
    });
    
    // Loading bar
    document.addEventListener('DOMContentLoaded', function () {
      let buttonClickCounter = 0;

      setInterval(showFakeLoadingBar, getRandomInterval());
      setTimeout(renderButton, 10000);

      function renderButton() {
        // Create a button element
        const button = document.getElementById('dynamicButton');
        console.log(button)
        if (!button) return;
        button.style.display = 'block'
        // Add a click event listener to relocate the button and check for the click count
        button.addEventListener('click', relocateButton);
      }
      function relocateButton() {
        // Increment the click count
        buttonClickCounter++;

        // Relocate the button to a new random position on the page
        const button = document.getElementById('dynamicButton');
        if (!button) return;
        const newPositionX = Math.random() * (window.innerWidth * 0.8);
        const newPositionY = Math.random() * (window.innerHeight * 0.8);
        button.style.left = `${newPositionX}px`;
        button.style.top = `${newPositionY}px`;

        // Check if the user clicked 10 times
        if (buttonClickCounter >= 10) {
          // Show a popup after 10 clicks
          alert("I'm going to be honest, This button does nothing");
        }
      }
      function showFakeLoadingBar() {
        const loadingBar = document.getElementById('fakeLoadingBar');
        if (!loadingBar) return;
        // Randomly position the loading bar within the page
        loadingBar.style.top = `${Math.random() * ((window.innerHeight * 0.70) - 5)}px`;
        loadingBar.style.left = `${Math.random() * ((window.innerWidth * 0.70) - 5)}px`;
    
        // Show the loading bar
        loadingBar.style.display = 'flex';
    
        // Hide the loading bar after a random duration (between 2-5 seconds)
        setTimeout(() => {
          loadingBar.style.display = 'none';
        }, getRandomDuration());
      }
    
      function getRandomInterval() {
        // Return a random interval between 30,000 ms (30 seconds) and 60,000 ms (60 seconds)
        return Math.floor(Math.random() * (20000 - 10000 + 1)) + 5000;
      }
    
      function getRandomDuration() {
        // Return a random duration between 2000 ms (2 seconds) and 5000 ms (5 seconds)
        return Math.floor(Math.random() * (8000 - 6000 + 1)) + 2000;
      }
    });
  }

  public getRandomMessage() {
    const randomIndex = Math.floor(Math.random() * this.misdirectionMessages.length);
    document.title = this.misdirectionMessages[randomIndex];
    setTimeout(() => this.getRandomMessage(), 6000);

  }
  

}
