const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const htmlPage = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ChupChap - Random Chat</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:sans-serif}
body{background:#0f172a;color:#f8fafc;display:flex;flex-direction:column;height:100vh}
header{background:#1e293b;padding:15px 20px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155}
.logo{font-size:1.4rem;font-weight:bold;color:#38bdf8}.logo span{color:#f8fafc}
.badge{background:#065f46;color:#34d399;padding:5px 12px;border-radius:20px;font-size:.85rem;font-weight:600}
#welcome{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:20px}
#welcome h1{font-size:1.8rem;margin-bottom:10px}#welcome p{color:#94a3b8;max-width:450px;margin-bottom:18px}
.rules{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:15px;max-width:450px;text-align:left;margin-bottom:20px;font-size:.88rem;color:#cbd5e1}
.rules h3{color:#f59e0b;margin-bottom:8px}.rules ul{padding-left:18px;line-height:1.6}
.agree{display:flex;align-items:center;gap:8px;margin-top:12px;color:#fff;font-weight:600;cursor:pointer}
.agree input{width:20px;height:20px}
#start-btn{background:#0284c7;color:#fff;border:none;padding:14px 32px;font-size:1.1rem;font-weight:bold;border-radius:8px;cursor:pointer}
#start-btn:disabled{background:#475569;opacity:.6;cursor:not-allowed}
#chat{display:none;flex-direction:column;flex:1;max-width:800px;width:100%;margin:0 auto;background:#1e293b}
.top-bar{background:#334155;padding:8px 15px;display:flex;justify-content:space-between;align-items:center}
#status{font-size:.88rem;color:#cbd5e1}
#report-btn{background:#b91c1c;color:#fff;border:none;padding:5px 10px;border-radius:5px;font-size:.8rem;cursor:pointer}
#msgs{flex:1;padding:15px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
.msg{max-width:75%;padding:10px 14px;border-radius:12px;font-size:.95rem;word-wrap:break-word}
.you{background:#0284c7;color:#fff;align-self:flex-end}
.stranger{background:#334155;color:#fff;align-self:flex-start}
.sys{color:#94a3b8;align-self:center;font-size:.85rem;font-style:italic;text-align:center}
.warn{background:#7f1d1d;color:#fecaca;align-self:center;font-size:.85rem;border-radius:8px}
#typing{padding:0 15px 5px;font-size:.8rem;color:#38bdf8;height:20px}
.input-box{display:flex;padding:10px;background:#0f172a;gap:8px;border-top:1px solid #334155}
#next-btn{background:#ef4444;color:#fff;border:none;padding:0 16px;border-radius:6px;font-weight:bold;cursor:pointer}
#msg-in{flex:1;padding:12px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#fff;outline:none}
#send-btn{background:#10b981;color:#fff;border:none;padding:0 20px;border-radius:6px;font-weight:bold;cursor:pointer}
#send-btn:disabled,#msg-in:disabled{opacity:.5}
</style>
</head>
<body>
<header>
  <div class="logo">Chup<span>Chap</span></div>
  <div class="badge">● <span id="count">0</span> Online</div>
</header>
<div id="welcome">
  <h1>Talk to Strangers on ChupChap!</h1>
  <p>কোনো লগইন বা পরিচয় ছাড়াই নতুন মানুষদের সাথে সুস্থ আড্ডা ও গল্প করুন।</p>
  <div class="rules">
    <h3>⚠️ নিরাপত্তা ও নিয়মাবলি:</h3>
    <ul>
      <li>শুধুমাত্র <strong>১৮+ (প্রাপ্তবয়স্ক)</strong> ব্যবহারকারীদের জন্য।</li>
      <li>অশ্লীল ভাষা, গালিগালাজ বা বুলিং সম্পূর্ণ নিষিদ্ধ।</li>
      <li>অপরিচিত কাউকে ফোন নম্বর, ঠিকানা বা ছবি দেবেন না।</li>
    </ul>
    <label class="agree"><input type="checkbox" id="chk"> আমি নিয়মগুলো মেনে চলতে সম্মত আছি (18+)</label>
  </div>
  <button id="start-btn" disabled>Start Chatting</button>
</div>
<div id="chat">
  <div class="top-bar"><div id="status">Connecting...</div><button id="report-btn">🚫 Report</button></div>
  <div id="msgs"></div>
  <div id="typing"></div>
  <div class="input-box">
    <button id="next-btn">Next</button>
    <input type="text" id="msg-in" placeholder="Write a message..." disabled autocomplete="off">
    <button id="send-btn" disabled>Send</button>
  </div>
</div>
<script src="/socket.io/socket.io.js"></script>
<script>
const socket = io();
const chk = document.getElementById('chk'), startBtn = document.getElementById('start-btn');
const msgs = document.getElementById('msgs'), msgIn = document.getElementById('msg-in'), sendBtn = document.getElementById('send-btn');
const bad = ['fuck','bitch','porn','sex','nude','magi','khanki','bal','chuda','sala','kuttar'];
let tOut;

chk.onchange = () => { startBtn.disabled = !chk.checked; };
startBtn.onclick = () => { document.getElementById('welcome').style.display='none'; document.getElementById('chat').style.display='flex'; find(); };
document.getElementById('next-btn').onclick = () => { socket.emit('disconnect_chat'); find(); };
document.getElementById('report-btn').onclick = () => { socket.emit('disconnect_chat'); msgs.innerHTML=''; add('🚫 ইউজার ব্লক করা হয়েছে। "Next" চাপুন।','warn'); msgIn.disabled=sendBtn.disabled=true; };
sendBtn.onclick = send;
socket.on('online_count', c => document.getElementById('count').innerText = c);

function find(){ msgs.innerHTML=''; msgIn.disabled=sendBtn.disabled=true; document.getElementById('status').innerText='নতুন কাউকে খোঁজা হচ্ছে...'; socket.emit('find_partner'); }
socket.on('waiting', () => add('অন্য একজন ইউজার অনলাইনে আসার জন্য অপেক্ষা করা হচ্ছে...','sys'));
socket.on('matched', () => { msgs.innerHTML=''; document.getElementById('status').innerText='Connected! যুক্ত হয়েছেন।'; add('Say Hi! ভদ্রভাবে কথা বলুন।','sys'); msgIn.disabled=sendBtn.disabled=false; msgIn.focus(); });
socket.on('receive_message', m => { document.getElementById('typing').innerText=''; bad.some(w=>m.toLowerCase().includes(w)) ? add('⚠️ অশ্লীল মেসেজ ব্লক করা হয়েছে।','warn') : add(m,'stranger'); });
socket.on('partner_typing', () => { document.getElementById('typing').innerText='Stranger is typing...'; clearTimeout(tOut); tOut=setTimeout(()=>document.getElementById('typing').innerText='',1500); });
socket.on('partner_disconnected', () => { document.getElementById('status').innerText='Disconnected.'; add('অপর পাশের মানুষটি চ্যাট কেটে দিয়েছেন। "Next" চাপুন।','sys'); msgIn.disabled=sendBtn.disabled=true; });

function send(){
  const t = msgIn.value;
  if(!t.trim()) return;
  if(bad.some(w=>t.toLowerCase().includes(w))){ add('⚠️ অশ্লীল শব্দ নিষিদ্ধ!','warn'); msgIn.value=''; return; }
  add(t,'you'); socket.emit('send_message',t); msgIn.value='';
}
msgIn.onkeypress = e => e.key==='Enter' ? send() : socket.emit('typing');
function add(t,c){ const d=document.createElement('div'); d.className='msg '+c; d.innerText=t; msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight; }
</script>
</body>
</html>`;

app.get('/', (req, res) => res.send(htmlPage));

let waiting = null;
let count = 0;

io.on('connection', (socket) => {
  count++;
  io.emit('online_count', count);

  socket.on('find_partner', () => {
    if (socket.partner) {
      socket.partner.emit('partner_disconnected');
      socket.partner.partner = null;
      socket.partner = null;
    }
    if (waiting && waiting.id !== socket.id) {
      const p = waiting;
      waiting = null;
      socket.partner = p;
      p.partner = socket;
      socket.emit('matched');
      p.emit('matched');
    } else {
      waiting = socket;
      socket.emit('waiting');
    }
  });

  socket.on('send_message', (m) => { if (socket.partner) socket.partner.emit('receive_message', m); });
  socket.on('typing', () => { if (socket.partner) socket.partner.emit('partner_typing'); });
  socket.on('disconnect_chat', () => {
    if (waiting && waiting.id === socket.id) waiting = null;
    if (socket.partner) {
      socket.partner.emit('partner_disconnected');
      socket.partner.partner = null;
      socket.partner = null;
    }
  });
  socket.on('disconnect', () => {
    count--;
    io.emit('online_count', count);
    if (waiting && waiting.id === socket.id) waiting = null;
    if (socket.partner) {
      socket.partner.emit('partner_disconnected');
      socket.partner.partner = null;
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('ChupChap running on ' + PORT));
