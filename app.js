const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXiYwQR_LUyHH7eGRCUm_mP38YP1I2kIVMHfWTld8S0cJTaanZsPWMt_EX0FAVW0ci/exec";

function fetchOrderStatus(orderId) {
  return new Promise((resolve, reject) => {
    const cleanId = orderId.trim();
    const cbName = "scStatusCb_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    const script = document.createElement("script");

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Masa tamat menyemak status"));
    }, 10000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
    }

    window[cbName] = (data) => {
      cleanup();
      if (!data || !data.ok) {
        reject(new Error((data && data.error) || "Gagal semak status"));
        return;
      }
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("Gagal memuatkan semakan status"));
    };

    const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
    script.src =
      `${APPS_SCRIPT_URL}${sep}orderId=${encodeURIComponent(cleanId)}` +
      `&callback=${encodeURIComponent(cbName)}`;
    document.body.appendChild(script);
  });
}

