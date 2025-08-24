const express = require('express');
const bodyParser = require('body-parser');
const dataset = require('./dataset.json');

const app = express();
app.use(bodyParser.json());

// Route principale du webhook
app.post('/webhook', (req, res) => {
    console.log('Requête reçue:', JSON.stringify(req.body, null, 2));

    const intent = req.body.queryResult.intent.displayName;
    const parameters = req.body.queryResult.parameters;

    let response = handleIntent(intent, parameters);

    res.json({
        fulfillmentText: response
    });
});

// Gestionnaire des intents
function handleIntent(intent, parameters) {
    console.log('Intent:', intent);
    console.log('Parameters:', parameters);

    switch (intent) {
        case 'search.properties':
            return searchProperties(parameters);
        case 'contact.info':
            return getContactInfo();
        case 'property.details':
            return getPropertyDetails(parameters);
        case 'services.info':
            return getServices();
        default:
            return "Bonjour ! Je peux vous aider à trouver des propriétés chez Orchid Island Real Estate. Que recherchez-vous ?";
    }
}

// Fonction de recherche de propriétés
function searchProperties(params) {
    let properties = dataset.properties.filter(p => p.status === 'available');

    // Filtrer par prix maximum
    if (params.max_price) {
        properties = properties.filter(p => p.price <= params.max_price);
    }

    // Filtrer par type de propriété
    if (params.property_type) {
        properties = properties.filter(p =>
            p.type.toLowerCase().includes(params.property_type.toLowerCase())
        );
    }

    // Filtrer par quartier
    if (params.district) {
        properties = properties.filter(p =>
            p.district.toLowerCase().includes(params.district.toLowerCase())
        );
    }

    // Filtrer par nombre de chambres
    if (params.bedrooms) {
        properties = properties.filter(p => p.bedrooms >= params.bedrooms);
    }

    if (properties.length === 0) {
        return "Désolé, aucune propriété ne correspond à vos critères. Voulez-vous élargir votre recherche ?";
    }

    let response = `🏠 J'ai trouvé ${properties.length} propriété(s) disponible(s):\n\n`;

    // Afficher les 3 premières propriétés
    properties.slice(0, 3).forEach(p => {
        response += `🏡 **${p.title}**\n`;
        response += `💰 Prix: ${p.price.toLocaleString()} MAD\n`;
        response += `📐 Surface: ${p.size}m²\n`;
        response += `🛏️ ${p.bedrooms} chambres, ${p.bathrooms} SDB\n`;
        response += `📍 ${p.district}\n\n`;
    });

    if (properties.length > 3) {
        response += `... et ${properties.length - 3} autre(s) propriété(s). Contactez-nous pour plus de détails !`;
    }

    return response;
}

// Informations de contact
function getContactInfo() {
    const contact = dataset.contact;
    return `📞 **Contactez Orchid Island Real Estate:**\n\n` +
        `📱 Téléphone: ${contact.phone}\n` +
        `📧 Email: ${contact.email}\n` +
        `📍 Adresse: ${contact.address}\n` +
        `🌐 Site web: ${contact.website}\n` +
        `🕒 Horaires: ${contact.hours}`;
}

// Détails d'une propriété spécifique
function getPropertyDetails(params) {
    const propertyId = params.property_id;
    const property = dataset.properties.find(p => p.id == propertyId);

    if (!property) {
        return "Propriété non trouvée. Voulez-vous voir notre liste complète ?";
    }

    let details = `🏡 **${property.title}**\n\n`;
    details += `💰 Prix: ${property.price.toLocaleString()} MAD\n`;
    details += `📐 Surface: ${property.size}m²\n`;
    details += `🛏️ ${property.bedrooms} chambres\n`;
    details += `🚿 ${property.bathrooms} salles de bain\n`;
    details += `📍 ${property.district}, ${property.location}\n`;
    details += `📅 Construite en: ${property.year_built}\n`;
    details += `🚗 Parking: ${property.parking} place(s)\n`;
    details += `🪑 ${property.furnished ? 'Meublée' : 'Non meublée'}\n\n`;
    details += `✨ **Équipements:**\n${property.features.join(', ')}\n\n`;
    details += `📝 ${property.description}`;

    return details;
}

// Services de l'agence
function getServices() {
    let response = `🔧 **Nos Services:**\n\n`;

    dataset.services.forEach(service => {
        if (service.available) {
            response += `✅ **${service.name}**\n${service.description}\n\n`;
        }
    });

    return response;
}

// Route de test
app.get('/', (req, res) => {
    res.send('Webhook Orchid Island Real Estate - Opérationnel ! 🏠');
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Webhook running on port ${PORT}`);
    console.log(`📊 Dataset loaded: ${dataset.properties.length} properties`);
});