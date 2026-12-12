
import React, { useState, useRef, useEffect } from 'react';
import './Chatbot.css';

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hi there! 👋 Welcome to Little Wonders! I'm WonderBot, your shopping assistant. How can I help you today?"
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const suggestions = [
    'What toys do you sell?',
    'Recommend toys for babies',
    'What payment methods are available?',
    'How can I track my order?',
    'How can I contact support?'
  ];

  // Match customer questions with suitable answers
  const getBotResponse = (question) => {
    const q = question.toLowerCase().trim();

    if (
      /\b(hi|hello|hey|good morning|good evening|good afternoon)\b/.test(q)
    ) {
      return "Hello! 😊 Welcome to Little Wonders! I'm happy to help you find something special. What are you looking for?";
    }

    if (
      q.includes('thank') ||
      q.includes('thanks')
    ) {
      return "You're most welcome! ❤️ Let me know if there's anything else I can help you with.";
    }

    if (
      q.includes('bye') ||
      q.includes('goodbye')
    ) {
      return "Goodbye! 👋 Thank you for visiting Little Wonders. Have a wonderful day!";
    }

    if (
      q.includes('toy') ||
      q.includes('product') ||
      q.includes('category') ||
      q.includes('sell')
    ) {
      return "We have lots of lovely toys! 🧸 Explore our categories:\n\n🧸 Soft Toys\n🚗 Vehicles\n🧱 Building Blocks\n🎎 Dolls\n📚 Educational Toys\n👶 Baby Toys\n\nVisit our Home page and select a category to explore the toys.";
    }

    if (
      q.includes('baby') ||
      q.includes('infant') ||
      q.includes('newborn')
    ) {
      return "Aww! 👶 We have a Baby Toys category with lovely options for little ones. Please explore the Baby Toys section on our Home page. Always check the recommended age and safety information before purchasing.";
    }

    if (
      q.includes('educational') ||
      q.includes('learning') ||
      q.includes('brain') ||
      q.includes('creative')
    ) {
      return "Learning through play is wonderful! 📚 Check out our Educational Toys and Building Blocks categories for toys that encourage creativity, problem-solving and learning.";
    }

    if (
      q.includes('soft toy') ||
      q.includes('teddy') ||
      q.includes('plush')
    ) {
      return "Looking for something cuddly? 🧸 Explore our Soft Toys category for adorable companions!";
    }

    if (
      q.includes('vehicle') ||
      q.includes('car') ||
      q.includes('truck') ||
      q.includes('bus')
    ) {
      return "Vroom vroom! 🚗 Check out our Vehicles category for fun toy vehicles.";
    }

    if (
      q.includes('block') ||
      q.includes('building')
    ) {
      return "Let's build something amazing! 🧱 Explore our Building Blocks category for creative play.";
    }

    if (
      q.includes('doll')
    ) {
      return "Looking for dolls? 🎎 Visit our Dolls category to explore the available collection.";
    }

    if (
      q.includes('price') ||
      q.includes('cost') ||
      q.includes('budget') ||
      q.includes('cheap') ||
      q.includes('under')
    ) {
      return "You can explore our products and compare their prices on the Home page. 💜 Use the product listings to find toys that match your budget.";
    }

    if (
      q.includes('cart') ||
      q.includes('add to cart')
    ) {
      return "🛒 You can add a toy to your cart by opening its product listing and selecting Add to Cart. You can view your cart using the cart icon.";
    }

    if (
      q.includes('wishlist') ||
      q.includes('favorite') ||
      q.includes('save toy')
    ) {
      return "❤️ Love a toy? Add it to your Wishlist using the wishlist option on the product. You can visit your Wishlist later to see your saved toys.";
    }

    if (
      q.includes('payment') ||
      q.includes('pay') ||
      q.includes('razorpay') ||
      q.includes('cod')
    ) {
      return "💳 Little Wonders supports Cash on Delivery and online payments through Razorpay. Select your preferred payment method during checkout.";
    }

    if (
      q.includes('order') &&
      (
        q.includes('track') ||
        q.includes('status') ||
        q.includes('where') ||
        q.includes('check')
      )
    ) {
      return "📦 You can check your order details and status by logging into your account and opening My Orders from the website menu.";
    }

    if (
      q.includes('order') ||
      q.includes('delivery')
    ) {
      return "📦 For your order details, please log in and visit My Orders. You can check the available order status information there.";
    }

    if (
      q.includes('cancel') ||
      q.includes('return') ||
      q.includes('refund')
    ) {
      return "We're sorry you are facing an issue. 💜 Please contact our customer support team with your order details for assistance. WonderBot cannot directly cancel orders or process refunds.";
    }

    if (
      q.includes('login') ||
      q.includes('sign in') ||
      q.includes('account') ||
      q.includes('register')
    ) {
      return "You can create an account or sign in using your email address and password. If you forget your password, use the Forgot Password option to reset it through OTP verification.";
    }

    if (
      q.includes('password') ||
      q.includes('forgot password')
    ) {
      return "No worries! 😊 Go to the login page and select Forgot Password. Enter your registered email, verify the OTP and create a new password.";
    }

    if (
      q.includes('support') ||
      q.includes('contact') ||
      q.includes('help') ||
      q.includes('customer care')
    ) {
      return "💜 I'm here to help with common questions! For personal order or payment issues, please use the support contact details provided by the store.";
    }

    if (
      q.includes('website') ||
      q.includes('home page') ||
      q.includes('navigate')
    ) {
      return "You can explore toys on the Home page, manage your Cart and Wishlist, view My Orders and update your Profile using the website navigation.";
    }

    return "I'm sorry, I couldn't find a matching answer for that question. 😅 Try asking me about toys, categories, payments, orders, delivery, cart or wishlist. You can also choose one of the suggested questions below! 💜";
  };

  const sendMessage = (text = input) => {
    const question = text.trim();

    if (!question) return;

    const customerMessage = {
      sender: 'user',
      text: question
    };

    const botMessage = {
      sender: 'bot',
      text: getBotResponse(question)
    };

    setMessages(previous => [
      ...previous,
      customerMessage,
      botMessage
    ]);

    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    setMessages([
      {
        sender: 'bot',
        text: "Hi there! 👋 Welcome back to Little Wonders! How can I help you today?"
      }
    ]);
  };

  return (
    <div className="wonderbot-container">

      {!isOpen && (
        <button
          className="wonderbot-floating-button"
          onClick={() => setIsOpen(true)}
          aria-label="Open WonderBot"
          title="Chat with WonderBot"
        >
          <span className="wonderbot-icon">💬</span>
          <span className="wonderbot-notification"></span>
        </button>
      )}

      {isOpen && (
        <div className="wonderbot-window">

          <div className="wonderbot-header">
            <div className="wonderbot-header-info">
              <div className="wonderbot-avatar">🧸</div>

              <div>
                <h3>WonderBot</h3>
                <p>
                  <span className="wonderbot-online-dot"></span>
                  Your Little Wonders Assistant
                </p>
              </div>
            </div>

            <div className="wonderbot-header-actions">
              <button
                onClick={clearChat}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                ↻
              </button>

              <button
                onClick={() => setIsOpen(false)}
                title="Close chatbot"
                aria-label="Close chatbot"
              >
                ×
              </button>
            </div>
          </div>

          <div className="wonderbot-messages">

            <div className="wonderbot-date">
              Welcome to Little Wonders 💜
            </div>

            {messages.map((message, index) => (
              <div
                key={index}
                className={`wonderbot-message-row ${message.sender}`}
              >
                {message.sender === 'bot' && (
                  <div className="wonderbot-small-avatar">🧸</div>
                )}

                <div className={`wonderbot-message ${message.sender}`}>
                  {message.text.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i !== message.text.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="wonderbot-suggestions">
                <p>Quick questions</p>

                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => sendMessage(suggestion)}
                  >
                    {suggestion}
                    <span>›</span>
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          <form
            className="wonderbot-input-area"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              aria-label="Type your question"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          <div className="wonderbot-footer">
            Made with 💜 for Little Wonders
          </div>

        </div>
      )}

    </div>
  );
}

export default Chatbot;
