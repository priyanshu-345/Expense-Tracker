# 💰 Expense Tracker with MongoDB

A full-stack expense tracking application with MongoDB database integration, user authentication, and modern web interface.

## 🚀 Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Transaction Management**: Add, edit, delete income and expense transactions
- **Real-time Balance**: Automatic calculation of balance, income, and expenses
- **Category System**: Organize transactions by categories (Food, Transport, etc.)
- **Data Export**: Export transaction data to CSV
- **Settings**: Customizable currency and theme
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

## 📋 Prerequisites

Before running this application, make sure you have:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **MongoDB** - Choose one option:
   - **Option A**: MongoDB Community Server - [Download here](https://www.mongodb.com/try/download/community)
   - **Option B**: MongoDB Atlas (Cloud) - [Sign up here](https://www.mongodb.com/atlas)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MongoDB

#### Option A: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Recommended)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `config.js` with your Atlas connection string:
   ```javascript
   MONGODB_URI: 'mongodb+srv://username:password@cluster.mongodb.net/expense-tracker'
   ```

### 3. Start the Application
```bash
# Start the server
npm start

# Or for development with auto-restart
npm run dev
```

### 4. Access the Application
- **Main App**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Register**: http://localhost:3000/register

## 📁 Project Structure

```
expense-tracker/
├── models/
│   ├── User.js          # User schema and authentication
│   └── Transaction.js   # Transaction schema
├── routes/
│   ├── auth.js          # Authentication routes
│   └── transactions.js  # Transaction CRUD routes
├── public/              # Static files (if any)
├── config.js           # Configuration settings
├── server.js           # Main server file
├── package.json        # Dependencies and scripts
├── index.html          # Main application page
├── login.html          # Login page
├── register.html       # Registration page
├── expense-api.js      # Frontend API integration
├── login-api.js        # Login API integration
└── README.md           # This file
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your-super-secret-jwt-key
PORT=3000
```

### Database Configuration
The application uses the following MongoDB collections:
- `users` - User accounts and settings
- `transactions` - Income and expense records

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/settings` - Update user settings

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/summary` - Get balance summary
- `POST /api/transactions` - Add new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `DELETE /api/transactions` - Clear all transactions
- `GET /api/transactions/export` - Export as CSV

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Input validation and sanitization
- CORS protection
- XSS protection headers

## 🎨 Customization

### Adding New Categories
Edit the category options in:
- `models/Transaction.js` (enum values)
- `index.html` (dropdown options)

### Styling
- Main styles: `expense.css`
- Login styles: `login.css`
- Responsive design included

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `config.js`
   - Verify network connectivity (for Atlas)

2. **Port Already in Use**
   - Change PORT in `config.js`
   - Kill existing process: `npx kill-port 3000`

3. **CORS Issues**
   - Ensure frontend and backend are on same domain
   - Check CORS configuration in `server.js`

### Logs
Check console output for detailed error messages and debugging information.

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the console logs
3. Create an issue in the repository

---

**Happy Expense Tracking! 💰**
