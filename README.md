# Backend Ledger

A comprehensive bank ledger system built with Node.js, Express, and MongoDB. Features user authentication, account management, and transaction processing with email notifications.

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Account Management**: Create and manage multiple bank accounts
- **Transaction Processing**: Transfer funds between accounts with ledger tracking
- **Email Notifications**: Automated emails for registrations and transactions
- **System User**: Built-in system user for initial fund transfers
- **Idempotency**: Transaction idempotency keys prevent duplicate processing
- **Token Blacklisting**: Secure logout with JWT token blacklisting
- **Responsive UI**: Modern dashboard for account and transaction management

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Frontend**: HTML, CSS, JavaScript
- **Email**: Nodemailer with Gmail OAuth2
- **Security**: bcryptjs for password hashing, httpOnly cookies

## Project Structure

```
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── money-rain.js
│   └── styles.css
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── routes/
│   │       ├── auth.routes.js
│   │       ├── account.routes.js
│   │       └── transaction.routes.js
│   ├── controller/
│   │   ├── auth.controller.js
│   │   ├── account.controller.js
│   │   └── transaction.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── user.model.js
│   │   ├── account.model.js
│   │   ├── transaction.model.js
│   │   ├── ledger.model.js
│   │   └── blacklist.model.js
│   ├── services/
│   │   └── email.service.js
│   └── app.js
├── server.js
└── package.json
```

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/adityanagvanshi61-byte/Backend-Ledger.git
   cd Backend-Ledger
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Setup environment variables** (create `.env` file):
   ```
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   PORT=3000
   NODE_ENV=development

   # Email Configuration (Gmail OAuth2)
   EMAIL_USER=your_email@gmail.com
   CLIENT_ID=your_google_oauth_client_id
   CLIENT_SECRET=your_google_oauth_client_secret
   REFRESH_TOKEN=your_google_oauth_refresh_token
   ```

4. **Start the server**:
   ```bash
   # Development (with auto-reload)
   npm run dev

   # Production
   npm start
   ```

5. **Access the application**:
   Open your browser and go to `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Accounts
- `POST /api/account/create` - Create a new account
- `GET /api/account` - Get all user accounts
- `GET /api/account/balance/:accountId` - Get account balance

### Transactions
- `POST /api/transaction` - Create a transaction between two accounts
- `POST /api/transaction/system/initial-funds` - System user initial fund transfer

### Health Check
- `GET /health` - Check if the service is running

## Usage

1. **Register**: Create a new user account with email and password
2. **Login**: Sign in with your credentials
3. **Create Account**: Create bank accounts after logging in
4. **Transfer Funds**: Send money between your accounts
5. **View Balance**: Check your account balance and transaction history

## Deployment

This project is deployed on **Vercel** (Serverless):

🌐 **Live**: [https://backend-ledger-e8by.vercel.app](https://backend-ledger-e8by.vercel.app)

To deploy your own:
1. Import the GitHub repo on [vercel.com](https://vercel.com)
2. Set all environment variables in Vercel's dashboard
3. Set `NODE_ENV=production`
4. Vercel auto-detects the `vercel.json` config and deploys

## License

MIT

## Author

Aditya Nagvanshi
