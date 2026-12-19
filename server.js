const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

let waitingUser = null;
let onlineCount = 0;

io.on('connection', (socket) => {
    onlineCount++;
    io.emit('online_count', onlineCount);

    socket.on('find_partner', () => {
        // আগের পার্টনার থাকলে ডিসকানেক্ট করা
        if (socket.partner) {
            socket.partner.emit('partner_disconnected');
            socket.partner.partner = null;
            socket.partner = null;
        }

        if (waitingUser && waitingUser.id !== socket.id) {
            // ম্যাচ পাওয়া গেছে!
            const partner = waitingUser;
            waitingUser = null;

            socket.partner = partner;
            partner.partner = socket;

            socket.emit('matched');
            partner.emit('matched');
        } else {
            // অপেক্ষার তালিকায় রাখা
            waitingUser = socket;
            socket.emit('waiting');
        }
    });

    socket.on('send_message', (msg) => {
        if (socket.partner && msg.trim() !== '') {
            socket.partner.emit('receive_message', msg);
        }
    });

    socket.on('typing', () => {
        if (socket.partner) {
            socket.partner.emit('partner_typing');
        }
    });

    socket.on('disconnect_chat', () => {
        if (waitingUser && waitingUser.id === socket.id) {
            waitingUser = null;
        }
        if (socket.partner) {
            socket.partner.emit('partner_disconnected');
            socket.partner.partner = null;
            socket.partner = null;
        }
    });

    socket.on('disconnect', () => {
        onlineCount--;
        io.emit('online_count', onlineCount);

        if (waitingUser && waitingUser.id === socket.id) {
            waitingUser = null;
        }
        if (socket.partner) {
            socket.partner.emit('partner_disconnected');
            socket.partner.partner = null;
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Stranger Kulgaon running on port ${PORT}`);
});
