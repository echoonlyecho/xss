const inpt = document.getElementById("input");
const btn = document.getElementById("button");
const content = document.getElementById("content");
const saveBtn = document.getElementById("saveBtn");
const loadBtn = document.getElementById("loadBtn");
const savedContent = document.getElementById("savedContent");

// 模拟敏感数据
document.cookie = "name=hello";
localStorage.setItem("token", "123");
localStorage.setItem(
  "userInfo",
  JSON.stringify({ username: "admin", role: "administrator" })
);

// 模拟存储型XSS的数据存储
let storedMessages = JSON.parse(localStorage.getItem("messages") || "[]");
// 反射型XSS - 直接执行用户输入
btn.addEventListener("click", () => {
  const value = inpt.value;
  if (value) {
    console.log("反射型XSS执行:", value);

    // 方法1：使用innerHTML + eval来执行script标签
    content.innerHTML = value;

    // 查找并执行所有script标签
    const scripts = content.querySelectorAll("script");
    scripts.forEach((script) => {
      eval(script.innerHTML);
    });

    // 清空输入框
    inpt.value = "";
  }
});

// 存储型XSS - 保存恶意内容到localStorage
if (saveBtn) {
  saveBtn.addEventListener("click", () => {
    const value = inpt.value;
    if (value) {
      console.log("存储型XSS保存:", value);

      // 模拟存储到数据库（这里用localStorage模拟）
      storedMessages.push({
        id: Date.now(),
        content: value,
        timestamp: new Date().toLocaleString(),
      });

      localStorage.setItem("messages", JSON.stringify(storedMessages));
      alert("消息已保存！");
      inpt.value = "";
    }
  });
}

// 加载并执行存储的XSS内容
if (loadBtn) {
  loadBtn.addEventListener("click", () => {
    console.log("加载存储型XSS内容");

    // 从存储中获取数据
    storedMessages = JSON.parse(localStorage.getItem("messages") || "[]");

    let html = "<h3>已保存的消息：</h3>";

    storedMessages.forEach((msg) => {
      html += `
        <div style="border: 1px solid #ccc; margin: 10px; padding: 10px;">
          <p><strong>时间:</strong> ${msg.timestamp}</p>
          <p><strong>内容:</strong> ${msg.content}</p>
        </div>
      `;
    });

    if (savedContent) {
      // 这里就是存储型XSS的漏洞点！
      savedContent.innerHTML = html;

      // 执行所有存储的script标签
      const scripts = savedContent.querySelectorAll("script");
      scripts.forEach((script) => {
        eval(script.innerHTML);
      });
    }
  });
}
