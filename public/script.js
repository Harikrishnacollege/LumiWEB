window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-HFF57FQTT7');
window._gaEnabled = true;

      /* ═══ UTM TRACKING — Sarthak's ad campaign analysis ═══ */
      (function () {
        var p = new URLSearchParams(window.location.search);
        [
          "utm_source",
          "utm_medium",
          "utm_campaign",
          "utm_content",
          "utm_term",
          "fbclid",
          "gclid",
        ].forEach(function (k) {
          var v = p.get(k) || sessionStorage.getItem(k) || "";
          if (v) sessionStorage.setItem(k, v);
          var el = document.getElementById(k);
          if (el) el.value = v;
        });
        var lp = document.getElementById("lp_url");
        var ref = document.getElementById("referrer");
        var sid = document.getElementById("sid");
        if (lp) lp.value = window.location.href;
        if (ref) ref.value = document.referrer || "direct";
        if (sid)
          sid.value =
            "SID-" +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2, 8).toUpperCase();
      })();

      /* ═══ META PIXEL — Visshal's marketing ═══ */
      function tPx(ev, d) {
        if (typeof fbq !== "undefined") fbq("track", ev, d || {});
        console.log("[Meta Pixel]", ev, d || {});
      }

      
      /* ═══ GA4 EVENT TRACKING FUNCTIONS ═══ */
      function trackWebinarRegistration(data) {
        if (typeof gtag !== 'undefined') {
          gtag('event', 'webinar_registration', {
            method: 'form',
            utm_source: data.utm_source || sessionStorage.getItem('utm_source') || 'direct',
            utm_medium: data.utm_medium || sessionStorage.getItem('utm_medium') || '',
            utm_campaign: data.utm_campaign || sessionStorage.getItem('utm_campaign') || ''
          });
        }
        console.log('[GA4] webinar_registration', data);
      }

      function trackEnrollClick(plan, label) {
        if (typeof gtag !== 'undefined') {
          gtag('event', 'enroll_click', {
            plan: plan || 'unknown',
            cta_label: label || 'enroll',
            utm_source: sessionStorage.getItem('utm_source') || 'direct',
            utm_medium: sessionStorage.getItem('utm_medium') || '',
            utm_campaign: sessionStorage.getItem('utm_campaign') || ''
          });
        }
        console.log('[GA4] enroll_click', plan, label);
      }

      function trackPaymentInitiated(plan, amount) {
        if (typeof gtag !== 'undefined') {
          gtag('event', 'payment_initiated', {
            plan: plan,
            value: amount,
            currency: 'INR',
            utm_source: sessionStorage.getItem('utm_source') || 'direct',
            utm_medium: sessionStorage.getItem('utm_medium') || '',
            utm_campaign: sessionStorage.getItem('utm_campaign') || ''
          });
        }
        console.log('[GA4] payment_initiated', plan);
      }

      function trackPaymentComplete(plan, amount, orderId) {
        if (typeof gtag !== 'undefined') {
          gtag('event', 'payment_complete', {
            plan: plan,
            value: amount,
            currency: 'INR',
            transaction_id: orderId,
            utm_source: sessionStorage.getItem('utm_source') || 'direct',
            utm_medium: sessionStorage.getItem('utm_medium') || '',
            utm_campaign: sessionStorage.getItem('utm_campaign') || ''
          });
        }
        console.log('[GA4] payment_complete', plan, amount, orderId);
      }

      function tGA(ev, p) {
        if (typeof gtag !== 'undefined' && window._gaEnabled) gtag('event', ev, p || {});
        console.log('[GA4]', ev, p || {});
      }

      /* ═══ CTA TRACKING ═══ */
      function tCTA(label) {
        if (label.includes('enroll') || label.includes('pay') || label.includes('pricing')) {
          trackEnrollClick("unknown", label);
        }
        tGA("cta_click", { cta_label: label });
        tPx("CustomEvent", { event_name: label });
        updateCounters(label);
      }

      /* ═══ SCROLL REVEAL ═══ */
      var ro = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add("on");
              if (
                e.target.id === "dashboard" ||
                e.target.classList.contains("dash")
              ) {
                setTimeout(function () {
                  var f = document.getElementById("progFill");
                  if (f) f.style.width = "62%";
                }, 400);
              }
            }
          });
        },
        { threshold: 0.12 },
      );
      document.querySelectorAll(".reveal").forEach(function (el) {
        ro.observe(el);
      });

      /* Funnel bars observer */
      var fo = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.querySelectorAll(".f-bar").forEach(function (b, i) {
                setTimeout(function () {
                  b.style.width = b.getAttribute("data-w");
                }, i * 110);
              });
            }
          });
        },
        { threshold: 0.2 },
      );
      var fs = document.getElementById("fSteps");
      if (fs) fo.observe(fs);

      /* ═══ NAV ═══ */
      window.addEventListener("scroll", function () {
        document
          .getElementById("nav")
          .classList.toggle("sc", window.scrollY > 50);
      });
      function toggleMob() {
        document.getElementById("mobNav").classList.toggle("open");
      }
      function closeMob() {
        document.getElementById("mobNav").classList.remove("open");
      }

      /* ═══ COUNTDOWN ═══ */
      (function () {
        var t = new Date();
        t.setDate(t.getDate() + 3);
        t.setHours(t.getHours() + 14);
        t.setMinutes(t.getMinutes() + 32);
        function tick() {
          var d = t - new Date();
          if (d <= 0) return;
          var pad = function (n) {
            return String(Math.floor(n)).padStart(2, "0");
          };
          document.getElementById("cdD").textContent = pad(d / 86400000);
          document.getElementById("cdH").textContent = pad(
            (d % 86400000) / 3600000,
          );
          document.getElementById("cdM").textContent = pad(
            (d % 3600000) / 60000,
          );
          document.getElementById("cdS").textContent = pad((d % 60000) / 1000);
        }
        tick();
        setInterval(tick, 1000);
      })();

      /* ═══ PAYMENT SYSTEM ═══ */
      var PRICES = { full: 12000, planner: 499, consult: 499, webinar: 299 };
      var curPlan = "full";

      var PLAN_NAMES = {
        full: "8-Week Full Program",
        planner: "Fertility Planner PDF",
        consult: "Online Consultation",
        webinar: "Webinar Ticket",
      };
      
      window.continueToPayment = function(plan) {
        curPlan = plan || "full";
        var price = PRICES[curPlan] || 0;
        var fmt = "₹" + price.toLocaleString("en-IN");
        document.getElementById("payAmt").textContent = price > 0 ? fmt : "Free";
        document.getElementById("btnAmt").textContent = price > 0 ? fmt : "Register Free";
        document.querySelector("#payForm .pay-sub").textContent = PLAN_NAMES[curPlan] || "Nithin's Homeopathy Enrollment";
        resetPay();
        document.getElementById("payment").scrollIntoView({ behavior: "smooth" });
      };

      function openPay(plan) {
        trackEnrollClick(plan, "open_pay_modal");
        if (!window.currentUser) {
          window.pendingPlanToBuy = plan;
          document.getElementById('auth-modal').style.display = 'flex';
          return;
        }
        window.continueToPayment(plan);

        var price = PRICES[curPlan] || 0;
        var fmt = "₹" + price.toLocaleString("en-IN");
        document.getElementById("payAmt").textContent =
          price > 0 ? fmt : "Free";
        document.getElementById("btnAmt").textContent =
          price > 0 ? fmt : "Register Free";
        document.querySelector("#payForm .pay-sub").textContent =
          PLAN_NAMES[curPlan] || "Nithin's Homeopathy Enrollment";
        resetPay();
        document
          .getElementById("payment")
          .scrollIntoView({ behavior: "smooth" });
        tGA("begin_checkout", {
          item_name: curPlan,
          value: price,
          currency: "INR",
        });
        tPx("InitiateCheckout", { value: price, currency: "INR" });
      }

      function swTab(tab, btn) {
        document.querySelectorAll(".ptab").forEach(function (b) {
          b.classList.remove("act");
        });
        btn.classList.add("act");
        document.querySelectorAll(".pay-panel").forEach(function (p) {
          p.classList.remove("act");
        });
        document
          .getElementById("pan" + (tab.charAt(0).toUpperCase() + tab.slice(1)))
          .classList.add("act");
      }

      function showPS(id) {
        document.getElementById("payForm").style.display = "none";
        document.getElementById("psProc").classList.remove("show");
        document.getElementById("psOk").classList.remove("show");
        document.getElementById("psFail").classList.remove("show");
        if (id) document.getElementById(id).classList.add("show");
        else document.getElementById("payForm").style.display = "block";
      }

      function resetPay() {
        showPS(null);
      }

      function doPay() {
        var woman = document.getElementById("pWoman")?.value.trim();
        var man = document.getElementById("pMan")?.value.trim();
        var e = document.getElementById("pEmail")?.value.trim();
        var ph = document.getElementById("pPhone")?.value.trim();
        var area = document.getElementById("pArea")?.value.trim();
        var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || "");
        var phoneOk = /^\+?\d[\d\s-]{8,18}\d$/.test(ph || "");
        if (!woman || !man || !e || !ph || !area) {
          alert(
            "Please complete the couple details and area before proceeding to payment.",
          );
          return;
        }
        if (!emailOk || !phoneOk) {
          alert("Please enter a valid email address and WhatsApp number.");
          return;
        }
        var price = PRICES[curPlan] || 0;
        if (price <= 0) {
          alert("This plan has no payment amount configured.");
          return;
        }
        showPS("psProc");
        fetch("/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: curPlan,
            woman: woman,
            man: man,
            email: e,
            phone: ph,
            area: area,
            utm: {
              source: sessionStorage.getItem("utm_source") || "direct",
              medium: sessionStorage.getItem("utm_medium") || "",
              campaign: sessionStorage.getItem("utm_campaign") || "",
              content: sessionStorage.getItem("utm_content") || "",
              term: sessionStorage.getItem("utm_term") || "",
            }
          }),
        })
          .then(function (res) {
            if (!res.ok) throw new Error("Order creation failed");
            return res.json();
          })
          .then(function (order) {
            var options = {
              key: order.key_id,
              amount: order.amount,
              currency: order.currency,
              name: order.name,
              description: order.description,
              order_id: order.order_id,
              prefill: order.prefill,
              notes: order.notes,
              theme: { color: "#b84070" },
              handler: function (response) {
                fetch("/verify-payment", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    plan: curPlan,
                    woman: woman,
                    man: man,
                    email: e,
                    phone: ph,
                    area: area,
                  }),
                })
                  .then(function (res) {
                    if (!res.ok) throw new Error("Payment verification failed");
                    return res.json();
                  })
                  .then(async function () {
                    showPS("psOk");
                    updateCounters("payment_success");
                    trackPaymentComplete(curPlan, PRICES[curPlan], response.razorpay_order_id);
                    
                    // Save to Firestore
                    if (window.currentUser && window.firebaseDb) {
                      try {
                        const { setDoc, doc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
                        await setDoc(doc(window.firebaseDb, "users", window.currentUser.uid), {
                          purchasedPlan: curPlan,
                          woman: woman,
                          man: man,
                          email: e,
                          phone: ph,
                          area: area,
                          purchaseDate: new Date().toISOString()
                        }, { merge: true });
                        // Trigger UI update
                        window.updatePricingUI && window.updatePricingUI(curPlan, "#");
                      } catch (err) {
                        console.error("Firestore save error:", err);
                      }
                    }
                    var paymentData = {
                      name: woman + " & " + man,
                      woman: woman,
                      man: man,
                      email: e,
                      phone: ph,
                      area: area,
                      plan: curPlan,
                      amount: PRICES[curPlan],
                      orderId: response.razorpay_order_id,
                      paymentId: response.razorpay_payment_id,
                    };
                    sendInvoiceEmail({
                      woman: paymentData.woman,
                      man: paymentData.man,
                      email: paymentData.email,
                      phone: paymentData.phone,
                      area: paymentData.area,
                      plan: paymentData.plan,
                      amount: paymentData.amount,
                      orderId: paymentData.orderId,
                      paymentId: paymentData.paymentId,
                    });
                    sendWebhook(paymentData);
                    setTimeout(function () {
                      document
                        .getElementById("ty-overlay")
                        .classList.add("show");
                    }, 1200);
                  })
                  .catch(function () {
                    showPS("psFail");
                  });
              },
              modal: {
                ondismiss: function () {
                  showPS(null);
                },
              },
            };
            if (typeof Razorpay === "undefined") {
              throw new Error("Razorpay checkout failed to load.");
            }
            var rzp = new Razorpay(options);
            rzp.on("payment.failed", function () {
              showPS("psFail");
              tGA("payment_failed", { plan: curPlan });
            });
            trackPaymentInitiated(curPlan, PRICES[curPlan]);
            rzp.open();
          })
          .catch(function (err) {
            console.error(err);
            alert(
              "Unable to create the payment order. Please try again or refresh the page.",
            );
            showPS(null);
          });
      }

      /* ═══ INVOICE EMAIL SYSTEM ═══ */
      function generateInvoiceHTML(data) {
        var total = data.amount || 0;
        var invoiceDate = new Date();
        var invoiceId =
          "INV-" +
          data.orderId.substring(data.orderId.length - 8).toUpperCase();

        var html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: 'DM Sans', Arial, sans-serif; color: #1e1519; line-height: 1.6; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #b84070, #8f2652); color: white; padding: 30px; text-align: center; border-radius: 8px; margin-bottom: 30px; }
            .header h1 { margin: 0; font-size: 28px; }
            .header p { margin: 5px 0 0 0; opacity: 0.9; }
            .invoice-details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; padding: 20px; background: #fef5f9; border-radius: 8px; }
            .detail-group h3 { margin: 0 0 10px 0; font-size: 12px; text-transform: uppercase; color: #b84070; font-weight: 700; }
            .detail-group p { margin: 5px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { background: #f8c8dc; padding: 12px; text-align: left; font-weight: 600; font-size: 13px; }
            td { padding: 12px; border-bottom: 1px solid #ffb3cf; font-size: 14px; }
            .total-row { background: #fffbf8; font-weight: 700; }
            .footer { background: #f0f0f0; padding: 20px; border-radius: 8px; text-align: center; font-size: 12px; color: #5a4655; }
            .success-badge { display: inline-block; background: #dcfce7; color: #15803d; padding: 8px 16px; border-radius: 20px; font-weight: 600; font-size: 12px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div style="font-size: 32px; margin-bottom: 10px;">🌸</div>
              <h1>Nithin's Homeopathy</h1>
              <p>Your Fertility Program Invoice</p>
            </div>
            
            <div class="success-badge">✓ Payment Confirmed</div>
            
            <div class="invoice-details">
              <div class="detail-group">
                <h3>Invoice Details</h3>
                <p><strong>Invoice #:</strong> ${invoiceId}</p>
                <p><strong>Order ID:</strong> ${data.orderId}</p>
                <p><strong>Date:</strong> ${invoiceDate.toLocaleDateString("en-IN")}</p>
              </div>
              <div class="detail-group">
                <h3>Patient Information</h3>
                <p><strong>Woman:</strong> ${data.woman}</p>
                <p><strong>Partner:</strong> ${data.man}</p>
                <p><strong>Location:</strong> ${data.area}</p>
              </div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th style="text-align: left;">Service</th>
                  <th style="text-align: center;">Quantity</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${PLAN_NAMES[data.plan] || "Nithin's Homeopathy Program"}</td>
                  <td style="text-align: center;">1</td>
                  <td style="text-align: right;">₹${total.toLocaleString("en-IN")}</td>
                </tr>
                <tr class="total-row">
                  <td colspan="2">Total Amount</td>
                  <td style="text-align: right;">₹${total.toLocaleString("en-IN")}</td>
                </tr>
              </tbody>
            </table>
            
            <div class="footer">
              <p style="margin: 0 0 10px 0; font-weight: 600;">Next Steps</p>
              <p style="margin: 5px 0;">✓ Dr. Divya will contact you on WhatsApp within 30 minutes</p>
              <p style="margin: 5px 0;">✓ Your Fertility Planner PDF will be sent via WhatsApp</p>
              <p style="margin: 5px 0;">✓ Week 1 consultation booking link will be shared</p>
              <p style="margin: 15px 0 0 0; border-top: 1px solid #d0d0d0; padding-top: 15px;">
                <strong>Questions?</strong> WhatsApp: +91-XXXXXXXXX or email: support@luminest.com
              </p>
            </div>
          </div>
        


</body>
        </html>
        `;
        return html;
      }

      function sendInvoiceEmail(data) {
        var invoiceHTML = generateInvoiceHTML(data);

        var emailPayload = {
          event: "send_invoice",
          timestamp: new Date().toISOString(),
          customer: {
            email: data.email,
            name: data.woman + " & " + data.man,
            phone: data.phone,
          },
          invoice: {
            orderId: data.orderId,
            paymentId: data.paymentId,
            plan: data.plan,
            amount: data.amount,
            html: invoiceHTML,
          },
        };

        console.log("[Invoice Email Payload]", emailPayload);

        /* ═══ SEND INVOICE VIA BACKEND ═══ */
        fetch("/send-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(emailPayload),
        })
          .then(function (res) {
            if (res.ok) {
              console.log("✅ Invoice email sent successfully to", data.email);
            }
          })
          .catch(function (err) {
            console.warn(
              "⚠️ Invoice email sending failed (backend may not be configured):",
              err.message,
            );
          });
      }

      /* ═══ PAYMENT WEBHOOK — Parthiban's WhatsApp onboarding ═══ */
      function sendWebhook(data) {
        var payload = {
          event: "payment_success",
          timestamp: new Date().toISOString(),
          customer: {
            name: data.name,
            email: data.email,
            whatsapp: data.phone,
          },
          order: {
            id: data.orderId,
            plan: data.plan,
            amount: data.amount,
            currency: "INR",
          },
          utm: {
            source: sessionStorage.getItem("utm_source") || "direct",
            medium: sessionStorage.getItem("utm_medium") || "",
            campaign: sessionStorage.getItem("utm_campaign") || "",
            fbclid: sessionStorage.getItem("fbclid") || "",
            gclid: sessionStorage.getItem("gclid") || "",
          },
          automation: {
            send_welcome_wa: true,
            send_planner_pdf: true,
            create_booking: true,
            add_to_group: true,
          },
        };
        console.log("[Webhook → Parthiban Automation]", payload);
        /* In production:
  fetch('https://hook.make.com/YOUR_WEBHOOK',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); */
      }

      /* ═══ WHATSAPP CONFIRMATION ═══ */
      function doWA() {
        var woman = document.getElementById("pWoman")?.value.trim() || "Valued";
        var man = document.getElementById("pMan")?.value.trim() || "Client";
        var n = woman + " & " + man;
        var oid = "LN-2024-" + Math.floor(Math.random() * 9000 + 1000);
        var msg = encodeURIComponent(
          "Hi Nithin's Homeopathy Team! 🌸\n\nI just enrolled in the 8-Week Fertility Program.\n\nName: " +
            n +
            "\nOrder: " +
            oid +
            "\nPlan: 8-Week Full Program\n\nLooking forward to starting! 🙏",
        );
        window.open("https://wa.me/91XXXXXXXXXX?text=" + msg, "_blank");
        tGA("whatsapp_onboarding_initiated");
        tPx("Contact");
      }
      function closeTY() {
        document.getElementById("ty-overlay").classList.remove("show");
      }

      /* ═══ WEBINAR FORM — Visshal's marketing ═══ */
      async function subWebinar(e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var data = Object.fromEntries(fd.entries());
        [
          "utm_source",
          "utm_medium",
          "utm_campaign",
          "utm_content",
          "utm_term",
          "fbclid",
          "gclid",
        ].forEach(function (k) {
          data[k] = data[k] || sessionStorage.getItem(k) || "";
        });
        data.timestamp = new Date().toISOString();
        data.landing_page = window.location.href;
        console.log("[Webinar Registration → CRM/Webhook]", data);
        try {
          var res = await fetch("/api/webinar-register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!res.ok) throw new Error("Registration failed");
          var result = await res.json();
          trackWebinarRegistration(data);
          tPx("Lead", { content_name: "Webinar Registration" });
          updateCounters("webinar_reg");
          var whatsappNote = "You will receive a WhatsApp confirmation within 5 minutes.";
          if (result.whatsapp && result.whatsapp.skipped) {
            whatsappNote = "WhatsApp confirmation is not configured yet, but your registration is saved.";
          } else if (result.whatsapp && !result.whatsapp.sent) {
            whatsappNote = "Your registration is saved, but WhatsApp confirmation could not be sent right now.";
          }
          alert("✅ Registration successful!\n\n" + whatsappNote + "\n\nSee you at the webinar, " + data.name + "! 🌸");
          e.target.reset();
        } catch (err) {
          console.error(err);
          alert("Unable to register right now. Please try again in a moment.");
        }
      }

      /* ═══ LIVE ANALYTICS COUNTERS ═══ */
      var ad = { vis: 1284, wb: 187, pay: 43, rev: 558957 };
      function updateCounters(ev) {
        if (ev === "webinar_reg") {
          ad.wb++;
          var el = document.getElementById("mWb");
          if (el) el.textContent = ad.wb;
        } else if (ev === "payment_success") {
          ad.pay++;
          ad.rev += PRICES[curPlan];
          var e2 = document.getElementById("mPay"),
            e3 = document.getElementById("mRev");
          if (e2) e2.textContent = ad.pay;
          if (e3) e3.textContent = (ad.rev / 100000).toFixed(1) + "L";
        }
      }
      setInterval(function () {
        if (Math.random() > 0.7) {
          ad.vis++;
          var el = document.getElementById("mVis");
          if (el) el.textContent = ad.vis.toLocaleString("en-IN");
        }
      }, 4500);

      /* ═══ FAQ ═══ */
      function togFAQ(el) {
        el.parentElement.classList.toggle("open");
      }

      /* ═══ CARD FORMAT ═══ */
      function fmtCard(inp) {
        var v = inp.value.replace(/\D/g, "").slice(0, 16);
        inp.value = v.replace(/(\d{4})(?=\d)/g, "$1 ");
      }

      /* ═══ PRICING SECTION VIEW TRACKING ═══ */
      var pvo = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              tGA("section_view", { section: "pricing" });
              tPx("ViewContent", { content_name: "Pricing" });
              pvo.disconnect();
            }
          });
        },
        { threshold: 0.3 },
      );
      var ps = document.getElementById("pricing");
      if (ps) pvo.observe(ps);

      /* ═══ PAGE VIEW TRACKING ═══ */
      tGA("page_view", {
        page_title: "Nithin's Homeopathy Landing",
        utm_source: sessionStorage.getItem("utm_source") || "direct",
      });
      tPx("PageView");



/* Firebase Auth */
(async function initFirebaseAuth() {
  try {
    const firebaseApp = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
    const firebaseAuth = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
    const firebaseStore = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const { initializeApp } = firebaseApp;
    const { getAuth, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged } = firebaseAuth;
    const { getFirestore, doc, setDoc, getDoc } = firebaseStore;

  const configResponse = await fetch("/api/firebase-config");
  if (!configResponse.ok) {
    throw new Error("Firebase client config is not available.");
  }
  const firebaseConfig = await configResponse.json();

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  
  window.firebaseAuth = auth;
  window.firebaseDb = db;
  window.currentUser = null;
  window.pendingPlanToBuy = null;

  // Listen for auth state
  onAuthStateChanged(auth, async (user) => {
    window.currentUser = user;
    if (user) {
      document.getElementById('auth-modal').style.display = 'none';
      
      // If they were trying to buy a plan, open payment now
      if (window.pendingPlanToBuy) {
        window.continueToPayment(window.pendingPlanToBuy);
        window.pendingPlanToBuy = null;
      }
      
      // Check if user already bought a plan
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists() && userDoc.data().purchasedPlan) {
        const plan = userDoc.data().purchasedPlan;
        window.updatePricingUI(plan, userDoc.data().invoiceUrl);
      }
    }
  });

  // Google Login
  document.getElementById('btn-google-login').onclick = () => {
    signInWithPopup(auth, new GoogleAuthProvider()).catch(err => alert(err.message));
  };

  // Email Login
  document.getElementById('btn-email-login').onclick = () => {
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-password').value;
    signInWithEmailAndPassword(auth, email, pass).catch(err => {
      if(err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        createUserWithEmailAndPassword(auth, email, pass).catch(e => alert(e.message));
      } else {
        alert(err.message);
      }
    });
  };

  // Phone Login (Simplified)
  let confirmationResult;
  document.getElementById('btn-phone-login').onclick = () => {
    const phoneNumber = document.getElementById('auth-phone').value;
    if(!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
    }
    
    if (document.getElementById('btn-phone-login').innerText === 'Send OTP to Phone') {
      signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier)
        .then((result) => {
          confirmationResult = result;
          document.getElementById('btn-phone-login').innerText = 'Verify OTP';
          document.getElementById('auth-phone').placeholder = 'Enter OTP';
          document.getElementById('auth-phone').value = '';
        }).catch(err => alert(err.message));
    } else {
      const code = document.getElementById('auth-phone').value;
      confirmationResult.confirm(code).catch(err => alert(err.message));
    }
  };

  window.updatePricingUI = function(planName, invoiceUrl) {
    const cards = document.querySelectorAll('.pcard');
    cards.forEach(card => {
      const title = card.querySelector('.h3') ? card.querySelector('.h3').innerText : '';
      if(title.includes('Full Program') && planName === 'full') {
        const btn = card.querySelector('.btn-p');
        if(btn) {
          btn.innerText = "This is your plan";
          btn.style.background = "#25D366";
          btn.onclick = null;
          
          const invoiceBtn = document.createElement('a');
          invoiceBtn.href = invoiceUrl || "#";
          invoiceBtn.innerText = "📄 View Invoice";
          invoiceBtn.className = "btn-o";
          invoiceBtn.style.marginTop = "10px";
          invoiceBtn.style.display = "block";
          invoiceBtn.style.textAlign = "center";
          btn.parentElement.appendChild(invoiceBtn);
        }
      }
    });
  }

  } catch (err) {
    console.warn("Firebase auth could not be initialized", err);
  }
})();
