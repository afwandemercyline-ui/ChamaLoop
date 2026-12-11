
import base64
import re
from datetime import datetime

import requests
from django.conf import settings


def get_daraja_base_url():
    """
    Returns the Safaricom Daraja API URL
    depending on the configured environment.
    """
    environment = settings.DARAJA_ENVIRONMENT

    if environment == 'sandbox':
        return 'https://sandbox.safaricom.co.ke'

    if environment == 'production':
        return 'https://api.safaricom.co.ke'

    raise ValueError('Invalid Daraja environment.')


def get_access_token():
    """
    Generates an OAuth access token from Daraja.
    """
    consumer_key = settings.DARAJA_CONSUMER_KEY
    consumer_secret = settings.DARAJA_CONSUMER_SECRET

    if not consumer_key or not consumer_secret:
        raise ValueError('Daraja API credentials are missing.')

    url = (
        f'{get_daraja_base_url()}'
        '/oauth/v1/generate?grant_type=client_credentials'
    )

    response = requests.get(
        url,
        auth=(consumer_key, consumer_secret),
        timeout=30
    )

    response.raise_for_status()

    data = response.json()
    access_token = data.get('access_token')

    if not access_token:
        raise ValueError('Could not obtain Daraja access token.')

    return access_token


def format_phone_number(phone_number):
    """
    Converts Kenyan phone numbers into 254 format.
    """

    phone = re.sub(r'\D', '', str(phone_number))

    if phone.startswith('0') and len(phone) == 10:
        phone = '254' + phone[1:]

    elif phone.startswith('7') and len(phone) == 9:
        phone = '254' + phone

    elif phone.startswith('1') and len(phone) == 9:
        phone = '254' + phone

    if not re.fullmatch(r'254[17]\d{8}', phone):
        raise ValueError(
            'Please provide a valid Kenyan M-Pesa phone number.'
        )

    return phone


def generate_password():
    """
    Generates the password required for STK Push.
    """

    shortcode = settings.DARAJA_SHORTCODE
    passkey = settings.DARAJA_PASSKEY

    if not shortcode or not passkey:
        raise ValueError(
            'Daraja shortcode or passkey is missing.'
        )

    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')

    password_string = f'{shortcode}{passkey}{timestamp}'

    password = base64.b64encode(
        password_string.encode('utf-8')
    ).decode('utf-8')

    return password, timestamp


def initiate_stk_push(
    phone_number,
    amount,
    account_reference='ChamaLoop',
    transaction_description='Chama Contribution'
):
    """
    Initiates an M-Pesa STK Push payment.
    """

    shortcode = settings.DARAJA_SHORTCODE
    callback_url = settings.DARAJA_CALLBACK_URL

    if not callback_url or not callback_url.startswith('https://'):
        raise ValueError(
            'A publicly accessible HTTPS callback URL is required.'
        )

    if not shortcode:
        raise ValueError('Daraja shortcode is missing.')

    try:
        amount = int(amount)
    except (ValueError, TypeError):
        raise ValueError(
            'Payment amount must be a valid whole number.'
        )

    if amount < 1:
        raise ValueError(
            'Payment amount must be at least KES 1.'
        )

    phone = format_phone_number(phone_number)

    access_token = get_access_token()

    password, timestamp = generate_password()

    url = (
        f'{get_daraja_base_url()}'
        '/mpesa/stkpush/v1/processrequest'
    )

    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json'
    }

    payload = {
        'BusinessShortCode': shortcode,
        'Password': password,
        'Timestamp': timestamp,
        'TransactionType': 'CustomerPayBillOnline',
        'Amount': amount,
        'PartyA': phone,
        'PartyB': shortcode,
        'PhoneNumber': phone,
        'CallBackURL': callback_url,
        'AccountReference': account_reference[:12],
        'TransactionDesc': transaction_description[:13]
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()
