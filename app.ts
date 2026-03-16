declare const payform: {
    setConfiguration(config: {
        callbackurl: string;
        sessionkey: string;
        channel: string;
        merchantid: string | undefined;
        purchasenumber: number;
        amount: number;
        language: string;
        font: string;
    }): void;
    createElement(
        type: 'card-number' | 'card-expiry' | 'card-cvc',
        options: { style: object; placeholder: string },
        elementId: string
    ): Promise<{ on(event: string, handler: (data: unknown) => void): void }>;
    createToken(
        elements: unknown[],
        holder: { name: string; lastName: string; email: string }
    ): Promise<{ transactionToken?: string; error?: { message?: string } }>;
};

const showError = (message: string): void => {
    const errorDiv = document.getElementById('error-message') as HTMLElement;
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.color = '';
};

const hideError = (): void => {
    const errorDiv = document.getElementById('error-message') as HTMLElement;
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
};

const loadForm = (): void => {
    const elementStyles = {
        base: {
            color: '#666666',
            fontWeight: 700,
            fontFamily: "'Montserrat', sans-serif",
            fontSize: '16px',
            fontSmoothing: 'antialiased',
            placeholder: { color: '#999999' },
            autofill: { color: '#e39f48' },
        },
        invalid: {
            color: '#E25950',
            '::placeholder': { color: '#FFCCA5' },
        },
    };

    const cardNumber = payform.createElement('card-number',
        { style: elementStyles, placeholder: 'Número de tarjeta' },
        'txtNumeroTarjeta');
    cardNumber.then(element => {
        element.on('bin', () => {});
        element.on('change', () => {});
        element.on('dcc', () => {});
        element.on('installments', () => {});
        element.on('lastFourDigits', () => {});
    });

    const cardExpiry = payform.createElement('card-expiry',
        { style: elementStyles, placeholder: 'MM/YY' },
        'txtFechaVencimiento');
    cardExpiry.then(element => {
        element.on('change', () => {});
    });

    const cardCvc = payform.createElement('card-cvc',
        { style: elementStyles, placeholder: 'CVC' },
        'txtCvv');
    cardCvc.then(element => {
        element.on('change', () => {});
    });

    document.getElementById('payment-form')!.addEventListener('submit', function (e) {
        e.preventDefault();
        hideError();

        const button = document.getElementById('pay-button') as HTMLButtonElement;
        button.disabled = true;
        button.textContent = 'Procesando...';

        payform.createToken([cardNumber, cardExpiry, cardCvc], {
            name: 'Juan',
            lastName: 'Lopez',
            email: 'cliente@ejemplo.com',
        }).then(result => {
            console.log(result);
            button.disabled = false;
            button.textContent = 'Pagar';

            if (result.error) {
                showError(result.error.message ?? 'Error al procesar la tarjeta.');
                console.error('Error createToken:', result.error);
            } else {
                const tokenDiv = document.getElementById('error-message') as HTMLElement;
                tokenDiv.style.display = 'block';
                tokenDiv.style.color = 'green';
                tokenDiv.textContent = `Token generado: ${result.transactionToken}`;
            }
        }).catch((err: unknown) => {
            button.disabled = false;
            button.textContent = 'Pagar';
            showError('Error inesperado al tokenizar la tarjeta.');
            console.error('Error inesperado:', err);
        });
    });
};

window.onload = async (): Promise<void> => {
    try {
        const res = await fetch('/api/session', { method: 'POST' });
        if (!res.ok) throw new Error(`Error obteniendo sesión: ${res.status}`);

        const { sessionKey, merchantId } = await res.json() as { sessionKey: string; merchantId: string };

        if (!sessionKey) throw new Error('No se recibió sessionKey en la respuesta.');

        payform.setConfiguration({
            callbackurl: '',
            sessionkey: sessionKey,
            channel: 'paycard',
            merchantid: merchantId,
            purchasenumber: 2020100901,
            amount: 100,
            language: 'es',
            font: 'https://fonts.googleapis.com/css?family=Montserrat:400&display=swap',
        });

        loadForm();
    } catch (error) {
        console.error('Error inicializando formulario de pago:', error);
        showError('Error al inicializar el formulario. Intenta recargar la página.');
    }
};
