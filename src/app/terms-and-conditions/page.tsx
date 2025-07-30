import React from 'react';

const TermsPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 text-gray-800 leading-relaxed space-y-6">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-extrabold">Find My Rentals</h1>
        <h2 className="text-2xl font-bold mt-2">Terms and Conditions</h2>
      </header>

      <p>
        These Terms and Conditions of Use (“Terms”) constitute a legally binding agreement between you ("you", "your", or "User") and Find My Rentals ("Company", "we", "us", or "our"), a corporation incorporated and existing under the laws of Canada, with respect to your use of the website, mobile application, platform, and associated services (collectively, the “Platform”).
      </p>

      <p>
        By accessing or using the Platform, you acknowledge that you have read, understood, and agreed to be bound by these Terms, together with our Privacy Policy. If you do not agree to these Terms, you must refrain from accessing or using the Platform.
      </p>

      <section>
        <h3 className="text-xl font-semibold">1. Platform Overview</h3>
        <p>
          The Platform functions as an online marketplace and intermediary service, facilitating the listing of residential rental properties and the connection of individuals seeking shared accommodation in Canada. The Company does not own, manage, lease, or broker any of the properties listed, nor does it act as an agent for any user.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">2. Eligibility</h3>
        <p>
          Use of the Platform is permitted only to individuals who are at least the age of majority in their province or territory of residence. By accessing the Platform, you represent and warrant that you are legally eligible to contract under applicable law. If you are under the age of majority, you may only use the Platform under the supervision and consent of a parent or legal guardian.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">3. User Accounts</h3>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Registration:</strong> You must register for an account with accurate and current information.</li>
          <li><strong>Security:</strong> You are responsible for maintaining your account security.</li>
          <li><strong>Restrictions:</strong> You agree not to:
            <ul className="list-disc list-inside ml-6">
              <li>Register more than one account per individual;</li>
              <li>Impersonate another person or entity;</li>
              <li>Use the Platform for unlawful, misleading, or harmful purposes.</li>
            </ul>
          </li>
        </ul>
      </section>

      <section>
        <h3 className="text-xl font-semibold">4. User Categories</h3>
        <p>The Platform facilitates interaction among:</p>
        <ul className="list-disc list-inside ml-4">
          <li>General Users</li>
          <li>Listers (Landlords, property managers)</li>
          <li>Roommate Seekers</li>
        </ul>
        <p>We do not verify or endorse user conduct or claims.</p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">5. Acceptable Use</h3>
        <p>You agree not to:</p>
        <ul className="list-disc list-inside ml-4">
          <li>Submit false or misleading information</li>
          <li>Post defamatory, obscene, or unlawful material</li>
          <li>Engage in spamming or phishing</li>
          <li>Upload malicious code or viruses</li>
        </ul>
      </section>

      <section>
        <h3 className="text-xl font-semibold">6. User Content and Listings</h3>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Responsibility:</strong> You are solely responsible for all content you upload.</li>
          <li><strong>License:</strong> You grant us a license to use your content for platform operation.</li>
          <li><strong>Monitoring:</strong> We may remove content that violates these Terms.</li>
        </ul>
      </section>

      <section>
        <h3 className="text-xl font-semibold">7. No Agency or Brokerage Relationship</h3>
        <p>
          The Company does not act as a real estate broker or agent. All due diligence is the user's responsibility.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">8. Payment Services</h3>
        <p>Payments may be handled by third-party processors. We are not liable for:</p>
        <ul className="list-disc list-inside ml-4">
          <li>Transaction failures or processor fees</li>
          <li>User errors in payment info</li>
          <li>Disputes between users</li>
        </ul>
        <p>Use is subject to processor terms and Canadian financial laws.</p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">9. Privacy</h3>
        <p>
          Your data is handled in accordance with the Personal Information Protection and Electronic Documents Act (PIPEDA) and our Privacy Policy.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">10. Limitation of Liability</h3>
        <p>
          To the fullest extent permitted by law, we are not liable for:
        </p>
        <ul className="list-disc list-inside ml-4">
          <li>Direct or indirect damages from platform use</li>
          <li>Conduct or content of other users</li>
          <li>Rental or lease outcomes</li>
        </ul>
      </section>

      <section>
        <h3 className="text-xl font-semibold">11. Indemnity</h3>
        <p>
          You agree to indemnify the Company against claims arising from your use of the Platform, your content, or your violation of laws or these Terms.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">12. Termination</h3>
        <p>
          We may suspend or terminate your account at any time for violations of these Terms or harmful behavior.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">13. Amendments</h3>
        <p>
          These Terms may be updated. Continued use after changes indicates acceptance.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">14. Governing Law and Jurisdiction</h3>
        <p>
          These Terms are governed by the laws of Ontario and Canada. Disputes will be handled in Ontario courts.
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">15. Contact Information</h3>
        <p>If you have questions, contact us at:</p>
        <p>
          Email: support@findmyrentals.ca<br />
          Address: 123 Rental Lane, Toronto, Ontario, Canada
        </p>
      </section>

      <section>
        <h3 className="text-xl font-semibold">16. Grievance Redressal</h3>
        <p>
          For complaints or abusive behavior, email us. We aim to respond within 10 business days.
        </p>
      </section>
    </div>
  );
};

export default TermsPage;
