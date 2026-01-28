from flask import Flask, render_template, jsonify
import requests

app = Flask(__name__)

# Your provided CoinGecko API Key
CG_API_KEY = "CG-dfQZPkryzSD9wKZWDgrs1ssF"


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/market-data')
def get_market_data():
    """Fetches real-time crypto market data from CoinGecko with 24h/7d change"""
    url = "https://api.coingecko.com/api/v3/coins/markets"
    params = {
        'vs_currency': 'usd',
        'order': 'market_cap_desc',
        'per_page': 12,
        'page': 1,
        'sparkline': 'true',
        'price_change_percentage': '24h,7d'
    }
    headers = {
        "accept": "application/json",
        "x-cg-demo-api-key": CG_API_KEY
    }

    try:
        response = requests.get(url, params=params, headers=headers, timeout=10)
        response.raise_for_status()
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/coin-details/<coin_id>')
def get_coin_details(coin_id):
    """Fetches historic chart data for a specific coin"""
    url = f"https://api.coingecko.com/api/v3/coins/{coin_id}/market_chart"
    params = {
        'vs_currency': 'usd',
        'days': '7',  # Get 7 days for trend comparison
        'interval': 'daily'
    }
    headers = {
        "accept": "application/json",
        "x-cg-demo-api-key": CG_API_KEY
    }

    try:
        response = requests.get(url, params=params, headers=headers, timeout=10)
        response.raise_for_status()
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)