function connectMQTT() {
    const host = 'wss://btim.brellahost.com.au:9001/';
    const notifyNumber = getStorageItem('notifyNumber');
    const notifyTopic = `psnotify`;
    const options = {
        keepalive: 20,
        clientId: notifyNumber,
        protocolId: 'MQTT',
        protocolVersion: 5,
        clean: true,
        reconnectPeriod: 1000,
        connectTimeout: 30 * 1000,
        will: {
            topic: 'psnotify/status',
            payload: '{"status":"offline"}',
            qos: 1,
            retain: true
        },
    };

    console.log('Connecting to PoolStat Notification Server');
    document.getElementById('statusMessage2').textContent = `Connecting to Notification Server...`;

    client = mqtt.connect(host, options);

    client.on('connect', function () {
        console.log('Connected to PoolStat Notification Server');
        document.getElementById('statusMessage2').textContent = `Connected to Notification Server`;
        client.subscribe(notifyTopic);
        client.publish('psnotify/status', `{"${notifyNumber}": "online"}`, { qos: 1, retain: true });
    });

    client.on('error', (err) => {
        console.log('Connection error: ', err);
        client.end();
    });

    client.on('close', () => {
        console.log('Disconnected from MQTT broker');
        try {
            if (client && client.connected) {
            }
        } catch (error) {
            console.error('Error publishing offline status:', error);
            document.getElementById('statusMessage2').textContent = `Disconnected from Notification Server`;
        }
    });

    client.on('message', function (topic, message) {
        try {
            var messageJSON = JSON.parse(message.toString());
            if (topic === notifyTopic) {
                if (messageJSON) {
                    if (messageJSON['notifyNumber'] === notifyNumber) {
                        
                        console.log('Handling message for notify number:', messageJSON);
                        handleMessage(messageJSON['message']);
                    }
                }
            }
        } catch (error) {
            console.error('Error parsing JSON message:', error);
        }
    });

    client.on('reconnect', () => {
        console.log('Reconnecting to Notification Server');
        document.getElementById('statusMessage2').textContent = `Reconnecting to Notification Server...`;
    });
}

window.onload = function () {
    if (getStorageItem('notifyNumber') !== null) {
        const notifyNumber = getStorageItem('notifyNumber').substring(2); // Remove 'IM' prefix
        console.log("Notify number found, connecting to Notification Server");
        document.getElementById('statusMessage1').textContent = `Mobile number is set to ${notifyNumber}`;
        document.getElementById('notifyNumber').value = notifyNumber;
        connectMQTT();
    } else {
        console.log("No notify number found, not connecting to Notification Server");
        document.getElementById('statusMessage1').textContent = `Please set your mobile number to receive notifications.`;
    }
};

function handleMessage(message) {
    console.log('Received message for notification:', message);
    const notifyMessageDiv = document.getElementById('notifyMessage1');
    if (notifyMessageDiv) {
        // Use textContent instead of innerHTML to avoid HTML parsing issues
        notifyMessageDiv.textContent = `Notification: ${message}`;
        // Add appropriate CSS class based on message content
        notifyMessageDiv.className = 'display';

        console.log('Updated notifyMessage1 div with:', message);
    } else {
        console.error('notifyMessage1 div not found');
    }
}   

function saveNotifyNumber() {
    const notifyInput = document.getElementById('notifyNumber');
    console.log("Saving notify number:", notifyInput.value);
    setStorageItem('notifyNumber', 'IM' + notifyInput.value);
    location.reload();
}

function setStorageItem(key, value) {
    console.log("Setting storage item:", key, value);
    localStorage.setItem(key, value);
}

function getStorageItem(key, defaultValue = null) {
    const value = localStorage.getItem(key);
    return value !== null ? value : defaultValue;
}