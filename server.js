require('dotenv').config();

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

const getAccessToken = async () => {
    const credentials = Buffer.from(
        `${process.env.NIUBIZ_USER}:${process.env.NIUBIZ_PASSWORD}`
    ).toString('base64');

    const res = await fetch(`${process.env.NIUBIZ_API_BASE_URL}/api.security/v1/security`, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
    });

    if (!res.ok) throw new Error(`Security request failed: ${res.status} ${res.statusText}`);
    return res.text();
};

const getClientIp = async () => {
    try {
        const res = await fetch('https://api.ipify.org?format=json');
        const data = await res.json();
        return data.ip;
    } catch {
        return '';
    }
};

app.post('/api/session', async (req, res) => {
    try {
        const accessToken = await getAccessToken();
        const clientIp = await getClientIp();
        const merchantId = process.env.NIUBIZ_MERCHANT_ID;

        const sessionRes = await fetch(
            `${process.env.NIUBIZ_API_BASE_URL}/api.ecommerce/v2/ecommerce/token/session/${merchantId}`,
            {
                method: 'POST',
                headers: {
                    Authorization: accessToken,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    channel: 'paycard',
                    amount: 100,
                    antifraud: {
                        clientIp,
                        merchantDefineData: {
                            MDD4: 'integraciones.visanet@necomplus.com',
                            MDD32: 'integraciones.visanet@necomplus.com',
                            MDD75: 'Registrado',
                            MDD77: '63',
                        },
                    },
                    dataMap: {
                        cardholderCity: 'Lima',
                        cardholderCountry: 'PE',
                        cardholderAddress: 'Av Jose Pardo 831',
                        cardholderPostalCode: '12345',
                        cardholderState: 'LIM',
                        cardholderPhoneNumber: '987654321',
                    },
                }),
            }
        );

        if (!sessionRes.ok) throw new Error(`Session request failed: ${sessionRes.status} ${sessionRes.statusText}`);

        const data = await sessionRes.json();
        res.json({ sessionKey: data.sessionKey, merchantId });
    } catch (error) {
        console.error('Error en /api/session:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
