// ====== EDIT THESE ======
const CONFIG = {
    API: "https://script.google.com/macros/s/AKfycbz4jud0GyNytw46GBWuw6UVaVVglUzRSAjGQIKVfmkvrTvmMi9Egks20sVoKi07ANzA4w/exec", // Google Apps Script Web App URL (see backend/Code.gs)
    SITE: "", // your live website address, e.g. https://parjaxinternational.com (used by build.js)
    CUR: "US$",
    CUR_CODE: "USD", // currency shown on prices
    WA: "923246486083",
    EMAIL: "parjaxinternational@gmail.com",
    MAP: "32.3478113,74.7096759",
    // Social slider: paste your page links; empty ones are hidden automatically
    SOCIAL: [
        { n: "Facebook", i: "f", u: "https://www.facebook.com/share/1AFvdJS4Pr/" }, { n: "X (Twitter)", i: "X", u: "https://x.com/Parjax" }, { n: "LinkedIn", i: "in", u: "https://www.linkedin.com/in/parjax-international-934512454" }, { n: "Instagram", i: "◎", u: "https://www.instagram.com/parjaxinternational" }, { n: "TikTok", i: "♪", u: "https://www.tiktok.com/@parjax_international" }, { n: "Threads", i: "@", u: "https://www.threads.com/@parjaxinternational" }
    ],
    CATS: ["Sports Wear", "Fight Wear", "Street Wear", "Casual Wear", "Jackets", "Gloves"],
    CATEGORY_SUBCATS: {
        "Sports Wear": ["Soccer / Football Uniforms", "American Football Uniforms", "Basketball Uniforms", "Volleyball Uniforms", "Rugby Uniforms", "Cycling Wear", "Softball Uniforms", "Padel Uniforms", "Baseball Uniforms", "Sports Tracksuits", "Sports Training Wear"],
        "Fight Wear": ["Boxing Uniforms", "Boxing Shorts", "MMA Fightwear", "Martial Arts Uniforms", "BJJ Rash Guards", "Kickboxing Uniforms", "Wrestling Wear", "Karate Uniforms", "Kung Fu Uniforms"],
        "Street Wear": ["Oversized T-Shirts", "Hoodies", "Streetwear Tracksuits", "Sweatshirts", "Joggers", "Streetwear Trousers"],
        "Casual Wear": ["Polo Shirts", "Casual T-Shirts", "Casual Shorts", "Casual Trousers"],
        "Jackets": ["Sports Jackets", "Track Jackets", "Windbreaker Jackets", "Bomber Jackets", "Varsity Jackets"],
        "Gloves": ["Boxing Gloves", "MMA Gloves", "Gym & Fitness Gloves", "Goalkeeper Gloves", "Cycling Gloves", "Motorcycle Gloves", "Sports & Winter Gloves"]
    }
};