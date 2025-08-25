const express = require('express');
const bodyParser = require('body-parser');
const dataset = require('./dataset.json');

const app = express();
app.use(bodyParser.json());

app.post('/webhook', (req, res) => {
    const intent = req.body.queryResult.intent.displayName;
    const parameters = req.body.queryResult.parameters;

    let response = handleIntent(intent, parameters);

    res.json({
        fulfillmentText: response
    });
});

function handleIntent(intent, parameters) {
    switch (intent) {
        case 'search_property':
        case 'search_by_price':
        case 'search_by_location':
            return searchProperties(parameters);
        default:
            return "Bonjour ! Je peux vous aider à trouver des propriétés. Dites-moi ce que vous recherchez.";
    }
}

function searchProperties(params) {
    let properties = dataset.properties.filter(p => p.status === 'available');

    // Filtre par prix
    if (params.max_price) {
        properties = properties.filter(p => p.price <= params.max_price);
    }

    // Filtre par type
    if (params.property_type) {
        properties = properties.filter(p =>
            p.type.toLowerCase().includes(params.property_type.toLowerCase())
        );
    }

    // Filtre par localisation
    if (params.location) {
        properties = properties.filter(p =>
            p.district.toLowerCase().includes(params.location.toLowerCase())
        );
    }

    if (properties.length === 0) {
        return "Désolé, aucune propriété ne correspond à vos critères.";
    }

    let response = `J'ai trouvé ${properties.length} propriété(s):\n\n`;

    properties.slice(0, 3).forEach(p => {
        response += `🏡 ${p.title}\n💰 ${p.price.toLocaleString()} MAD\n📍 ${p.district}\n🏠 ${p.bedrooms} chambres\n\n`;
    });

    return response;
}

app.get('/', (req, res) => {
    res.send('Webhook Orchid Island - Opérationnel !');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Webhook running on port ${PORT}`);
});