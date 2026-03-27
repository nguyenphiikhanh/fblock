const SUPABASE_URL = 'https://kjpiuwijgijgnbsqvncw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqcGl1d2lqZ2lqZ25ic3F2bmN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MDM3NTgsImV4cCI6MjA5MDE3OTc1OH0.jkpQDGxtg-NyqvtNRxqmEyBgtQWPNZ1TMIIsy-04g8Y'; // anon key

// 1. Hàm kiểm tra Key trong máy
function initExtension() {
  chrome.storage.local.get(['myDeviceKey'], (result) => {
    let key = result.myDeviceKey;
    
    // Nếu chưa từng nhập Key (Cài lần đầu)
    if (!key) {
      key = prompt("🛠 FB Locker - Setup lần đầu:\nVui lòng nhập Device Key của bạn để kích hoạt Extension:");
      
      if (key) {
        // Lưu lại vĩnh viễn vào trình duyệt
        chrome.storage.local.set({ myDeviceKey: key }, () => {
          checkLockStatus(key);
        });
      } else {
        alert("Chưa nhập Key, Extension sẽ không hoạt động!");
      }
    } else {
      // Đã có Key rồi thì gọi API check luôn
      checkLockStatus(key);
    }
  });
}

// 2. Hàm gọi API Supabase check trạng thái
async function checkLockStatus(deviceKey) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/ext_devices?device_key=eq.${deviceKey}&select=is_locked`, {
      method: 'GET',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    const data = await response.json();
    
    // Nếu key tồn tại trên Supabase và is_locked = true
    if (data && data.length > 0 && data[0].is_locked === true) {
      createFakeLock();
    }
  } catch (error) {
    console.error('Lỗi khi kiểm tra trạng thái khóa:', error);
  }
}

// 3. Hàm tạo giao diện màn hình khóa (Không còn mật đạo)
function createFakeLock() {
  document.documentElement.classList.add('fb-locked');

  const overlay = document.createElement('div');
  overlay.id = 'fb-privacy-overlay';
  const today = new Date().toLocaleDateString('vi-VN');

  overlay.innerHTML = `
    <div class="fb-fake-card">
      <div class="fb-fake-logo">Meta</div>
      <h2 class="fb-fake-header">Tài khoản của bạn đã bị khóa</h2>
      <p class="fb-fake-desc">Chúng tôi đã phát hiện thấy hoạt động bất thường trên tài khoản của bạn. Điều này có thể có nghĩa là ai đó đã sử dụng tài khoản của bạn mà bạn không biết.</p>
      <div class="fb-fake-info-box">
        <div class="fb-fake-info-item"><strong>Ngày khóa:</strong> ${today}</div>
        <div class="fb-fake-info-item">Để bảo vệ bạn, trang cá nhân của bạn sẽ không hiển thị với mọi người trên Facebook và bạn không thể sử dụng tài khoản của mình.</div>
      </div>
    </div>
  `;
  document.documentElement.appendChild(overlay);
}

// Kích hoạt luồng chạy
initExtension();