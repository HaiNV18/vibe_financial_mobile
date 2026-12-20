import os from 'os';
import { createApp } from './app';
import { env } from './config/env';

function getLanAddresses(): string[] {
  const interfaces = os.networkInterfaces();
  const addresses: string[] = [];
  for (const list of Object.values(interfaces)) {
    if (!list) continue;
    for (const iface of list) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  return addresses;
}

const app = createApp();

app.listen(env.port, env.host, () => {
  console.log(`\n🚀 VN Finance Pulse Backend đang chạy:`);
  console.log(`   - Local:   http://localhost:${env.port}`);
  const lans = getLanAddresses();
  for (const ip of lans) {
    console.log(`   - LAN:     http://${ip}:${env.port}  (dùng cho Expo Go trên điện thoại)`);
  }
  console.log(`   - Health:  http://localhost:${env.port}/health\n`);
});
