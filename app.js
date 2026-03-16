const showError = (message) => {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.color = '';
}

const hideError = () => {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
}

const loadForm = () => {
    var elementStyles = {
        base: {
            color: '#666666',
            fontWeight: 700,
            fontFamily: "'Montserrat', sans-serif",
            fontSize: '16px',
            fontSmoothing: 'antialiased',
            placeholder: {
                color: '#999999',
            },
            autofill: {
                color: '#e39f48',
            },
        },
        invalid: {
            color: '#E25950',
            '::placeholder': {
                color: '#FFCCA5',
            },
        },
    };

    var cardNumber = payform.createElement('card-number',
        { style: elementStyles, placeholder: 'Número de tarjeta' },
        'txtNumeroTarjeta');
    cardNumber.then(element => {
        element.on('bin', function (data) { });
        element.on('change', function (data) { });
        element.on('dcc', function (data) { });
        element.on('installments', function (data) { });
        element.on('lastFourDigits', function (data) { });
    });

    var cardExpiry = payform.createElement('card-expiry',
        { style: elementStyles, placeholder: 'MM/YY' },
        'txtFechaVencimiento');
    cardExpiry.then(element => {
        element.on('change', function (data) { });
    });

    var cardCvc = payform.createElement('card-cvc',
        { style: elementStyles, placeholder: 'CVC' },
        'txtCvv');
    cardCvc.then(element => {
        element.on('change', function (data) { });
    });

    document.getElementById('payment-form').addEventListener('submit', function (e) {
        e.preventDefault();
        hideError();

        const button = document.getElementById('pay-button');
        button.disabled = true;
        button.textContent = 'Procesando...';

        payform.createToken([cardNumber, cardExpiry, cardCvc], {
            name: 'Juan',
            lastName: 'Lopez',
            email: 'cliente@ejemplo.com'
        }).then(function (result) {
            console.log(result);
            button.disabled = false;
            button.textContent = 'Pagar';

            if (result.error) {
                showError(result.error.message || 'Error al procesar la tarjeta.');
                console.error('Error createToken:', result.error);
            } else {
                console.log('Token recibido:', result);
                const tokenDiv = document.getElementById('error-message');
                tokenDiv.style.display = 'block';
                tokenDiv.style.color = 'green';
                tokenDiv.textContent = `Token generado: ${result.transactionToken}`;
            }
        }).catch(function (err) {
            button.disabled = false;
            button.textContent = 'Pagar';
            showError('Error inesperado al tokenizar la tarjeta.');
            console.error('Error inesperado:', err);
        });
    });
}

window.onload = async function () {
    try {
        const res = await fetch('/api/session', { method: 'POST' });
        if (!res.ok) throw new Error(`Error obteniendo sesión: ${res.status}`);

        const { sessionKey, merchantId } = await res.json();

        if (!sessionKey) {
            throw new Error('No se recibió sessionKey en la respuesta.');
        }

        payform.setConfiguration({
            callbackurl: '',
            sessionkey: sessionKey,
            channel: 'paycard',
            merchantid: merchantId,
            purchasenumber: 2020100901,
            amount: 100,
            language: 'es',
            font: 'https://fonts.googleapis.com/css?family=Montserrat:400&display=swap'
        });

        loadForm();
    } catch (error) {
        console.error('Error inicializando formulario de pago:', error);
        showError('Error al inicializar el formulario. Intenta recargar la página.');
    }
}
