/**
 * PMO SOLUTIONS - Registro Post-Pago Niubiz
 *
 * Gestiona el envío progresivo vía AJAX del formulario de registro de comprobante
 * con degradación elegante a POST tradicional y compatibilidad estricta con CSP.
 */
(function() {
  'use strict';

  function initPaymentRegisterForm() {
    var form = document.getElementById('formRegistroPago');
    var btn = document.getElementById('btnSubmitForm');
    var feedback = document.getElementById('formFeedback');

    if (!form || !btn) {
      return;
    }

    form.addEventListener('submit', function(e) {
      if (!window.fetch) {
        return;
      }
      e.preventDefault();

      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Registrando datos…';
      if (feedback) {
        feedback.className = 'd-none alert mb-3 small';
        feedback.textContent = '';
      }

      var formData = new FormData(form);

      fetch('/registro-pago/submit', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json'
        },
        body: formData
      })
      .then(function(res) {
        return res.json().then(function(data) {
          return { ok: res.ok, status: res.status, data: data };
        });
      })
      .then(function(result) {
        if (result.ok && result.data && result.data.success) {
          if (feedback) {
            feedback.className = 'alert alert-success mb-3 small';
            feedback.textContent = result.data.message || 'Registro exitoso. Redireccionando…';
          }
          if (result.data.redirect) {
            window.location.assign(result.data.redirect);
          } else {
            window.location.assign('/pago-exitoso?curso=' + encodeURIComponent(formData.get('curso') || '') + '&clase=' + encodeURIComponent(formData.get('clase') || '1'));
          }
        } else {
          btn.disabled = false;
          btn.innerHTML = '<i class="fas fa-paper-plane me-2"></i> Enviar mis Datos de Inscripción';
          var errMsg = (result.data && result.data.message) ? result.data.message : 'Ocurrió un error al procesar el formulario. Por favor verifica tus datos.';
          if (feedback) {
            feedback.className = 'alert alert-danger mb-3 small';
            feedback.textContent = errMsg;
          }
        }
      })
      .catch(function() {
        form.submit();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPaymentRegisterForm);
  } else {
    initPaymentRegisterForm();
  }
})();
