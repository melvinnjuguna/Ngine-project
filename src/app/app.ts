import { Component, inject, computed, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NodeMonitorService } from './node-monitor.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private monitorService = inject(NodeMonitorService);

  // Link our template loop straight to our backpressure-managed background worker state
  devices = this.monitorService.devices;

  // Deriving metrics cleanly using fine-grained computed signals
  activeDevicesCount = computed(() => this.devices().length);

  ngOnInit() {
    // Fire up the high-frequency background traffic simulation immediately
    this.monitorService.simulateLiveAudienceTraffic();
  }
}
