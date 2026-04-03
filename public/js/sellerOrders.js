document.addEventListener("DOMContentLoaded", () => {
    let selectedOrderId = null;
    let selectedPhone = null;

    const otpPopup = document.getElementById("otpPopup");
    const otpInput = document.getElementById("deliveryOtpInput");
    const confirmBtn = document.getElementById("confirmDeliveryBtn");
    const cancelBtn = document.getElementById("cancelDeliveryBtn");

    // STATUS DROPDOWN HANDLER
    document.querySelectorAll(".statusSelect").forEach(select => {
        select.addEventListener("change", async function () {

            const newStatus = this.value;

            const parentTd = this.closest("td");
            const orderId = parentTd.dataset.orderId;
            const phone = parentTd.dataset.phone;

            // SAVE NORMAL STATUS WITHOUT OTP
            if (newStatus !== "Delivered") {
                await fetch("/seller/update-status", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ orderId, status: newStatus })
                });

                alert("Status updated to " + newStatus);
                location.reload();
                return;
            }

            // If Delivered → SEND OTP FIRST
            selectedOrderId = orderId;
            selectedPhone = phone;

            const sendData = await fetch("/seller/send-delivery-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone })
            });

            const response = await sendData.json();

            if (response.success) {
                otpPopup.classList.remove("hidden");
            } else {
                alert("Failed to send OTP.");
            }
        });
    });

    // CONFIRM OTP AND UPDATE ORDER TO DELIVERED
    confirmBtn.addEventListener("click", async () => {
        const otp = otpInput.value;

        if (!otp) return alert("Enter OTP");

        const verify = await fetch("/seller/verify-delivery-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                phone: selectedPhone,
                otp,
                orderId: selectedOrderId
            })
        });

        const result = await verify.json();

        if (result.success) {
            alert("Order marked Delivered!");
            location.reload();
        } else {
            alert(result.message || "Invalid OTP");
        }
    });

    cancelBtn.addEventListener("click", () => {
        otpPopup.classList.add("hidden");
        otpInput.value = "";
    });
});
