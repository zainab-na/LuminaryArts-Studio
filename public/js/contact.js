document.addEventListener("DOMContentLoaded", function () {
    const contactForm = document.getElementById("studioInquirySubmissionForm");
    if (contactForm) {
        contactForm.addEventListener("submit", function (e) {
            e.preventDefault();
            alert("Inquiry cached successfully! Our support agents will contact you shortly.");
            contactForm.reset();
        });
    }
});