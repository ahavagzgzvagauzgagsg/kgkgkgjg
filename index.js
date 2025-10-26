const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const express = require('express');

const app = express();

// التوكن مباشرة في الكود
const token = '7808177610:AAFrgR4l9Nm4K7sKTwUiqJJN5hnRNmxmdDQ';

// تهيئة البوت مع معالجة الأخطاء
let bot;
try {
  bot = new TelegramBot(token, { 
    polling: true
  });
  console.log('✅ Bot initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize bot:', error);
  process.exit(1);
}

// تجاهل الرسائل القديمة
function isOldMessage(msgOrQuery) {
  const now = Math.floor(Date.now() / 1000);
  return (now - msgOrQuery.date) > 180;
}

// ترجمة النص إلى الإنجليزية
async function translateToEnglish(text) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`;
    const res = await axios.get(url, { timeout: 10000 });
    return res.data[0].map(item => item[0]).join('');
  } catch (e) {
    console.error('Translation error:', e.message);
    return text;
  }
}

// روابط صور الهويات
const imageLinks = [
  "https://ibb.co/sdN2K1Ck",
    "https://ibb.co/vrHcDYT",
    "https://ibb.co/KcFH5JDd",
    "https://ibb.co/fYPgVtSv",
    "https://ibb.co/W4rwyQ5c",
    "https://ibb.co/sJM1zBVm",
    "https://ibb.co/tM4xLzPY",
    "https://ibb.co/fzW9SV7T",
    "https://ibb.co/B5tkvQwv",
    "https://ibb.co/wZyD2QvJ",
    "https://ibb.co/Gv1019Sv",
    "https://ibb.co/tM9LMvxY",
    "https://ibb.co/bj9Rk8t8",
    "https://ibb.co/YFv52DG2",
    "https://ibb.co/Q7LCMRd8",
    "https://ibb.co/ycxqL1v7",
    "https://ibb.co/YBr5Nppw",
    "https://ibb.co/60zBBjxp",
    "https://ibb.co/jZGYqfGq",
    "https://ibb.co/Hpq9RdSs",
    "https://ibb.co/g8hZrY6",
    "https://ibb.co/tMf2rxhr",
    "https://ibb.co/35Npyp55",
    "https://ibb.co/t53xXZM",
    "https://ibb.co/LdD694b1",
    "https://ibb.co/0RKJJcJW",
    "https://ibb.co/rXBHPTc",
    "https://ibb.co/CKsFKmyf",
    "https://ibb.co/23dddfJd",
    "https://ibb.co/5xfxGLMj",
    "https://ibb.co/TXNxgPR",
    "https://ibb.co/cKd2yw8m",
    "https://ibb.co/fYbg70HP",
    "https://ibb.co/b5gTyQq8",
    "https://ibb.co/ZQf3hcR",
    "https://ibb.co/zCHP7jC",
    "https://ibb.co/HDj4HFmt",
    "https://ibb.co/F47s193y",
    "https://ibb.co/6RRYmLM5",
    "https://ibb.co/G3TgKSVp",
    "https://ibb.co/xqKBjLxJ",
    "https://ibb.co/991QF3CB",
    "https://ibb.co/Wv38WSqG",
    "https://ibb.co/fVWKBZdz",
    "https://ibb.co/sM9NZBn",
    "https://ibb.co/fdV57Gdd",
    "https://ibb.co/mrgTtr7T",
    "https://ibb.co/Hpk7Q6yj",
    "https://ibb.co/mrjG2Dcp",
    "https://ibb.co/0jWKxBYW",
    "https://ibb.co/kghQTM1N",
    "https://ibb.co/sdmjJMFs",
    "https://ibb.co/0VrydqV1",
    "https://ibb.co/Xf8pqz1B",
    "https://ibb.co/spQ16DrC",
    "https://ibb.co/BV4jdy13",
    "https://ibb.co/0ygVtTMJ",
    "https://ibb.co/ynFmr9s5",
    "https://ibb.co/9H7pmszX",
    "https://ibb.co/bj1gT4Dd",
    "https://ibb.co/gLSmjTpY",
    "https://ibb.co/fGzC58kQ",
    "https://ibb.co/ymTYN4Ps",
    "https://ibb.co/wZFMsQvc",
    "https://ibb.co/C3kjhHdR",
    "https://ibb.co/GvfbSrXw",
    "https://ibb.co/nqNC77fm",
    "https://ibb.co/rKPPnjRv",
    "https://ibb.co/jCBfksy",
    "https://ibb.co/FkXDXwYW",
    "https://ibb.co/W4YnNsZz",
    "https://ibb.co/cShSfqXJ",
    "https://ibb.co/zVFjLLXb",
    "https://ibb.co/XZTMjsdC",
    "https://ibb.co/CKHxbpzY",
    "https://ibb.co/Ld8pb3XJ",
    "https://ibb.co/sd9fRfd2",
    "https://ibb.co/LXvtyxDr",
    "https://ibb.co/qY2J2jD2",
    "https://ibb.co/XZCJRYLF",
    "https://ibb.co/F4M4cZqK",
    "https://ibb.co/twd5Jykc",
    "https://ibb.co/hRVsf6J1",
    "https://ibb.co/JDJpsvd",
    "https://ibb.co/9mhWF7kM",
    "https://ibb.co/dsF8stYP",
    "https://ibb.co/mF48c7NQ",
    "https://ibb.co/yFzWMvMj",
    "https://ibb.co/rqWfxwS",
    "https://ibb.co/Xf7ZkmVM",
    "https://ibb.co/jPWd31ct",
    "https://ibb.co/bR1nM0Lm",
    "https://ibb.co/DD0fz6NM",
    "https://ibb.co/LzFWyM3s",
    "https://ibb.co/R5WL560",
    "https://ibb.co/rfT6jnqt",
    "https://ibb.co/1Y0ypjsw",
    "https://ibb.co/KpfrR6FH",
    "https://ibb.co/jvL637Nt",
    "https://ibb.co/0pTZbrmB",
    "https://ibb.co/mCP9kH9Z",
    "https://ibb.co/Q354w8k7",
    "https://ibb.co/xSQ6RVwW",
    "https://ibb.co/7FS3DdJ",
    "https://ibb.co/ZRwQysjk",
    "https://ibb.co/4wFPNmST",
    "https://ibb.co/2302b8nm",
    "https://ibb.co/TDfgYH54",
    "https://ibb.co/bRv4XXk1",
    "https://ibb.co/wFBCw62C",
    "https://ibb.co/JR8gQ6TS",
    "https://ibb.co/nXDwGLq",
    "https://ibb.co/Z6xcxzkd",
    "https://ibb.co/V0fNyZ64",
    "https://ibb.co/Y7h6T5hZ",
    "https://ibb.co/933fv5bK",
    "https://ibb.co/Lhscw1rB",
    "https://ibb.co/zhDd72DW",
    "https://ibb.co/RGx18HJg",
    "https://ibb.co/n8sVcBKG",
    "https://ibb.co/MDFM2Vnc",
    "https://ibb.co/hF161DfB",
    "https://ibb.co/JWyqyShy",
    "https://ibb.co/mjK9MhQ",
    "https://ibb.co/b4bCrW7",
    "https://ibb.co/FLtbH0nw",
    "https://ibb.co/G35ZRKHM",
    "https://ibb.co/BHn0cRmL",
    "https://ibb.co/5gnwT3SQ",
    "https://ibb.co/PVFN3fg",
    "https://ibb.co/KxYkfgfs",
    "https://ibb.co/6cSmCV6g",
    "https://ibb.co/zTrWx6Tp",
    "https://ibb.co/LzWMf869",
    "https://ibb.co/CKpFdKxP",
    "https://ibb.co/fdGBsZNH",
    "https://ibb.co/RktkxqDy",
    "https://ibb.co/9mPXhxR0",
    "https://ibb.co/wZPVwyMj",
    "https://ibb.co/p6WzCCND",
    "https://ibb.co/QwJyHZy",
    "https://ibb.co/SkfZk5S",
    "https://ibb.co/6csV8TPY",
    "https://ibb.co/n8CSV06C",
    "https://ibb.co/wN8q4sWJ",
    "https://ibb.co/LD81cnPq",
    "https://ibb.co/5Xvr7mHV",
    "https://ibb.co/QFNL7Nt5",
    "https://ibb.co/9kMLytz6",
    "https://ibb.co/fYcxy6PF",
    "https://ibb.co/qFBC1fBG",
    "https://ibb.co/6RYjTpXv",
    "https://ibb.co/JRxVDxVs",
    "https://ibb.co/jkyVbL0Z",
    "https://ibb.co/tM2gw9vw",
    "https://ibb.co/4R84ZVdY",
    "https://ibb.co/8LnX5wWW",
    "https://ibb.co/fdshRJxG",
    "https://ibb.co/sSQP574",
    "https://ibb.co/q3pyLjZL",
    "https://ibb.co/dsHYR8zm",
    "https://ibb.co/23CBgHpb",
    "https://ibb.co/r2bs1wbx",
    "https://ibb.co/nVzY9KJ",
    "https://ibb.co/Wp0Lws7g",
    "https://ibb.co/vCbmbmGQ",
    "https://ibb.co/dYvqQNY",
    "https://ibb.co/xKWnpV8R",
    "https://ibb.co/2YYR2gpM",
    "https://ibb.co/2YYR2gpM",
    "https://ibb.co/qFj7H5XM",
    "https://ibb.co/XrSsnhQw",
    "https://ibb.co/hFCJCZ1F",
    "https://ibb.co/nqfvjPSg",
    "https://ibb.co/B1f8L7f",
    "https://ibb.co/4Zcnm82d",
    "https://ibb.co/4Zcnm82d",
    "https://ibb.co/4Zcnm82d",
    "https://ibb.co/Y751tr8b",
    "https://ibb.co/d05Ljf1Z",
    "https://ibb.co/ZRFCXsPZ",
    "https://ibb.co/MkdLwzZf",
    "https://ibb.co/XrVmgr04",
    "https://ibb.co/kgrqTTR5",
    "https://ibb.co/gM0pn7nF",
    "https://ibb.co/3yWqZfK0",
];

const userDownloads = {};
const MAX_DOWNLOADS = 5;
const TIME_WINDOW = 24 * 60 * 60 * 1000;
const pendingUsers = new Map();

// /start command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const opts = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "توليد صورة 🖼", callback_data: "generate_image" },
          { text: "هويات مزورة 🪪", callback_data: "download_image" }
        ]
      ]
    }
  };
  bot.sendMessage(chatId, "👋 مرحباً! اختر أحد الخيارات:", opts).catch(error => {
    console.error('Error sending start message:', error);
  });
});

// معالجة الأزرار
bot.on('callback_query', async (callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;

  if (isOldMessage(callbackQuery)) return;

  try {
    if (data === 'generate_image') {
      pendingUsers.set(chatId, true);
      await bot.sendMessage(chatId, '📷 أرسل وصف الصورة (بالعربية أو الإنجليزية):');
      return;
    }

    if (data === 'download_image') {
      const userId = callbackQuery.from.id;
      const now = Date.now();

      if (!userDownloads[userId] || (now - userDownloads[userId].startTime) > TIME_WINDOW) {
        userDownloads[userId] = { count: 0, startTime: now };
      }

      if (userDownloads[userId].count < MAX_DOWNLOADS) {
        // إرسال الصورة كـ document للحفاظ على الجودة الأصلية
        const imgUrl = imageLinks[Math.floor(Math.random() * imageLinks.length)];
        try {
          await bot.sendDocument(chatId, imgUrl);
          userDownloads[userId].count += 1;
        } catch (e) {
          console.error('sendDocument error:', e);
          // بديل إذا فشل document
          try {
            await bot.sendPhoto(chatId, imgUrl);
            userDownloads[userId].count += 1;
          } catch (e2) {
            console.error('sendPhoto backup error:', e2);
            await bot.sendMessage(chatId, '❌ تعذّر إرسال الهوية، حاول لاحقاً.');
          }
        }
      } else {
        const remaining = TIME_WINDOW - (now - userDownloads[userId].startTime);
        const hours = Math.floor(remaining / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        await bot.answerCallbackQuery(callbackQuery.id, {
          text: `لقد وصلت الحد الأقصى (5 هويات). حاول بعد ${hours} ساعة و ${minutes} دقيقة.`,
          show_alert: true
        });
      }
    }
  } catch (error) {
    console.error('Error in callback query:', error);
    await bot.sendMessage(chatId, '❌ حدث خطأ، يرجى المحاولة مرة أخرى.');
  }
});

// استقبال وصف الصورة (توليد)
bot.on('message', async (msg) => {
  // تجاهل الرسائل التي ليست نصية أو أوامر
  if (!msg.text || msg.text.startsWith('/')) return;
  
  const chatId = msg.chat.id;
  const prompt = msg.text.trim();
  
  if (!prompt || !pendingUsers.has(chatId)) return;
  if (isOldMessage(msg)) return;
  
  pendingUsers.delete(chatId);

  let waitingMsg;
  try {
    waitingMsg = await bot.sendMessage(chatId, '✨ جاري إنشاء الصورة، يرجى الانتظار...');
    
    const englishPrompt = await translateToEnglish(prompt);
    const apiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(englishPrompt)}?nologo=true&width=1024&height=1024`;

    const response = await axios.get(apiUrl, { 
      responseType: 'arraybuffer', 
      timeout: 60000 
    });
    
    const filePath = path.join(__dirname, `${Date.now()}_image.png`);
    fs.writeFileSync(filePath, response.data);

    // حذف رسالة الانتظار
    await bot.deleteMessage(chatId, waitingMsg.message_id).catch(() => {});

    // إرسال الصورة بدون caption
    await bot.sendPhoto(chatId, fs.createReadStream(filePath));
    
    // حذف الملف المؤقت
    fs.unlinkSync(filePath);
    
  } catch (err) {
    console.error('Image generation error:', err);
    
    // محاولة حذف رسالة الانتظار إذا كانت موجودة
    if (waitingMsg) {
      await bot.deleteMessage(chatId, waitingMsg.message_id).catch(() => {});
    }
    
    await bot.sendMessage(chatId, '❌ فشل توليد الصورة. حاول مرة أخرى لاحقاً.');
  }
});

// معالجة الأخطاء غير المتوقعة
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// تنظيف الملفات المؤقتة كل 10 دقائق
setInterval(() => {
  try {
    const files = fs.readdirSync(__dirname);
    files.filter(f => f.endsWith('.png') || f.endsWith('.jpg'))
         .forEach(f => {
           try { 
             fs.unlinkSync(path.join(__dirname, f)); 
           } catch (e) {
             // تجاهل الأخطاء في حذف الملفات
           }
         });
  } catch (error) {
    console.error('Error in cleanup:', error);
  }
}, 10 * 60 * 1000);

// صفحة رئيسية للتحقق من أن الخادم يعمل
app.get('/', (req, res) => {
  res.send('🤖 Telegram Bot is running successfully!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Bot running on port ${PORT}`);
  console.log(`✅ Server is healthy and listening`);
});