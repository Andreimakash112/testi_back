const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Statement = require('./models/Statement');

dotenv.config(); // Загружаем переменные окружения

const app = express();

// Подключение к MongoDB 
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Подключились к MongoDB'))
    .catch((err) => console.error('Ошибка подключения к MongoDB:', err));


app.use(cors());
app.use(express.json());


const authRouter = express.Router();

// Регистрация пользователя
app.post('/registration', async (req, res) => {
    const { login, password, fio, phoneNumber, email } = req.body;

    // Проверяем наличие пользователя 
    const existingUser = await User.findOne({ login });
    if (existingUser) {
        return res.status(400).json({ message: 'Пользователь с таким логином уже существует!' });
    }

   
    const hashedPassword = await bcrypt.hash(password, 10);

    // статус 
    let userStatus = '1'; // обычный пользователь
    if (login === 'admink' && password === 'cleanservi') {
        userStatus = '2'; //админ
    }

    // Создаем  пользователя
    const newUser = new User({
        login,
        password: hashedPassword,
        fio,
        phoneNumber,
        email,
        userStatus
    });

    await newUser.save()
        .then(savedUser => {
            res.json({ message: 'Вы успешно зарегистрировались!', savedUser });
        })
        .catch(error => {
            console.error("Ошибка сохранения:", error);
            res.status(500).json({ message: 'Ошибка сервера при регистрации.', error });
        });
});

// Авторизация 
authRouter.post('/login', async (req, res) => {
    const { login, password } = req.body;

    try {
        const user = await User.findOne({ login });
        if (!user) return res.status(400).json({ message: 'Неверный логин или пароль.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Неверный логин или пароль.' });

        // Генерируем токен 
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера.', error: err.message });
    }
});


app.post('/api/addStatement', async (req, res) => {
    try {
        const { region, type, carNumber, statementText, date } = req.body;

        // Проверим  поля
        if (!region || !type ||  !statementText || !date) {
            return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
        }

      
        const newStatement = new Statement({
            region,
            type,
            text: statementText,
            date,
            approved: false
        });

        // Сохраняем заявку в базу данных
        await newStatement.save();

        res.json({ message: 'Заявление успешно отправлено!' });
    } catch (err) {
        console.error('Ошибка при создании :', err);
        res.status(500).json({ message: 'Ошибка сервера я.', error: err.message });
    }
});


app.get('/api/getStatements', async (req, res) => {
    try {
        const statements = await Statement.find().sort('-createdAt');
        res.json({ statements });
    } catch (err) {
        console.error('Ошибка :', err);
        res.status(500).json({ message: 'Ошибка сервера .', error: err.message });
    }
});


app.use('/auth', authRouter);

// Запуск сервера
const PORT = process.env.PORT || 9001;
app.listen(PORT, () => {
    console.log(`Сервер запущен на порте ${PORT}`);
});