import Modal from "../Modal/Modal.js";
import { store } from "../../modules/state/store.js";
import { reportPin } from "../../modules/api/api.js";

export default class ReportModal extends Modal {
   constructor({ pin }) {
      super({
         title: `Пожаловаться на пин "${pin.description}"`,
         content: ReportModal.renderContent(),
         onClose: () => { }
      });

      this.pin = pin;

      this.addSubmitButton();

   }

   static renderContent() {
      return `
      <div class="reasons-list">
        <label><input type="radio" name="reason" value="spam"> Это спам</label>
        <label><input type="radio" name="reason" value="violence"> Неприемлемый контент</label>
        <label><input type="radio" name="reason" value="nudity"> Нарушение авторских прав</label>
        <label><input type="radio" name="reason" value="other"> Другое</label>
      </div>
      <textarea id="reportComment" placeholder="Комментарий "></textarea>
    `;
   }


   addSubmitButton() {
      const footer = this.overlay.querySelector(".modal-footer");

      const submitBtn = document.createElement("button");
      submitBtn.className = "modal-submit";
      submitBtn.textContent = "Отправить";

      submitBtn.addEventListener("click", () => this.handleSubmit());

      footer.appendChild(submitBtn);
   }

   async handleSubmit() {
      const pinId = this.pin.id;

      if (!store.state.reportedPinIds) store.state.reportedPinIds = [];
      if (store.state.reportedPinIds.includes(pinId)) {
         alert("Вы уже пожаловались на этот пин");
         return;
      }

      const selectedReason = this.overlay.querySelector('input[name="reason"]:checked');
      if (!selectedReason) {
         alert("Выберите причину жалобы");
         return;
      }

      const comment = this.overlay.querySelector("#reportComment").value;

      if (selectedReason.value === "other" && comment === "") {
         alert("Пожалуйста, укажите причину в комментарии для пункта 'Другое'");
         return;
      }

      try {
         await reportPin(pinId, selectedReason.value, comment);

         // Блокируем повторную жалобу
         store.state.reportedPinIds.push(pinId);

         store.hidePin(pinId);

         alert("Жалоба отправлена! Пин скрыт.");
         this.close();

      } catch (error) {
         console.error("Ошибка при отправке жалобы:", error);
         alert("Не удалось отправить жалобу");
         const submitBtn = this.overlay.querySelector(".modal-submit");
         submitBtn.textContent = "Отправить";
         submitBtn.disabled = false;
      }
   }
}