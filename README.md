# Portfolio samples

Three working samples by Abdulqader Alkarsh, published with GitHub Pages.

| Sample | What it shows |
|---|---|
| [Restaurant site](restaurant/) | Arabic mobile-first menu with cart, minimum order, delivery fee and WhatsApp ordering, a printable QR page, and an AI assistant that answers from the menu and fills the order. The restaurant name is fictional. |
| [Excel sales dashboard](sales/sales-dashboard.xlsx) | One year of real e-commerce sales, cleaned and logged, with dropdown filters driving live formulas and charts. |
| [Data analysis report](sales/report.html) | Python analysis of the same data: trend, customer concentration, RFM segments, cohort retention, products bought together, and recommendations. |

The restaurant sample runs as plain HTML, CSS and JavaScript with no build step and no running cost.
Its menu, prices and settings live in `restaurant/menu.js`.
It opens in English or Arabic by the browser's language, and `?lang=en` or `?lang=ar` picks one.

### The menu assistant

`restaurant/assistant.js` adds a chat built with [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).
It runs in the page, so the restaurant needs no server and no AI key.
The model reads the menu and calls four small tools: show dishes, suggest a meal, update the order and read the order.
Names, prices and totals on the cards come from the page, never from the model.
The assistant fills the order, and only the visitor can send it.
Without a site key in `menu.js`, the button stays hidden and the site works as before.

## Data source

The Excel dashboard and the report use the UCI Online Retail dataset:
Chen, D. (2015). Online Retail [Dataset]. UCI Machine Learning Repository. https://doi.org/10.24432/C5BW33.
Licensed under CC BY 4.0.
The analysis is independent and not affiliated with the shop the data comes from.
