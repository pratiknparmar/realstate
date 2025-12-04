"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen bg-gray-50 py-12">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="absolute left-8 top-[5rem] rounded-full bg-[#353537] p-2 flex items-center justify-center shadow-md hover:bg-gray-700 transition-colors z-50"
      >
        <Image
          src="/icons/backbuttonn.svg"
          width={32}
          height={32}
          alt="Back"
        />
      </button>

      <div className="max-w-3xl mx-auto px-6">
        <div className="bg-white rounded-xl shadow-md p-10 prose prose-sm sm:prose lg:prose-lg max-w-none">
          <h1 className="text-3xl font-semibold text-gray-900 text-center mb-10">
            Privacy Policy
          </h1>

          <p>
            The privacy of our clients and users is very important to the team
            at findmyrentals (“Company”, “we”, “us”, or “our”). We are
            committed to being open and transparent about the information we
            collect from you, a user of our website, mobile application, and
            related services (collectively, the “Platform”), and how that
            information is used.
          </p>

          <p>
            This Privacy Policy describes how the information you provide to
            us, or that we learn from you through the Platform, is collected,
            used, and disclosed. If you do not agree with this Privacy Policy,
            please refrain from using the Platform.
          </p>

          <hr className="my-6 border-gray-200" />

          <h2>The Information We Collect</h2>

          <h3>User-Provided Information</h3>
          <p>
            We may collect personal identification information in various ways,
            including when you register for an account, create a listing, search
            for a property, subscribe to newsletters, or interact with the
            Platform. This may include:
          </p>
          <ul>
            <li>Name, email address, phone number, and contact details;</li>
            <li>Payment information (when processing paid services or listings);</li>
            <li>Profile information, including gender;</li>
            <li>Any other information you voluntarily provide.</li>
          </ul>
          <p>
            You may choose not to provide certain information; however, doing
            so may limit access to specific features of the Platform.
          </p>

          <h3>Gender Information</h3>
          <ul>
            <li>This data is not used for discrimination.</li>
            <li>Providing gender information is voluntary, and you may select “Other” or opt out.</li>
            <li>It is used only for matching and personalization of the Platform experience.</li>
          </ul>

          <h3>Non-Personal Information</h3>
          <p>
            We may collect non-identifiable information about your interaction
            with the Platform, such as browser type, device type, operating
            system, IP address, and usage patterns.
          </p>

          <h3>Cookies and Tracking</h3>
          <p>
            We use cookies and similar technologies to improve user experience,
            remember preferences, analyse traffic, and enhance Platform
            performance. You may disable cookies through your browser, but some
            features may not function properly.
          </p>

          <h3>Automatically Collected Information</h3>
          <ul>
            <li>Log data (pages viewed, time spent, referring sites);</li>
            <li>Device identifiers;</li>
            <li>Location information (if enabled on your browser or mobile device).</li>
          </ul>

          <hr className="my-6 border-gray-200" />

          <h2>How We Use Your Information</h2>
          <ul>
            <li>To operate, maintain, and provide access to the Platform.</li>
            <li>To use gender and preference data solely for improving roommate/property match results.</li>
            <li>To process registration, verify identity, and communicate with you about your account.</li>
            <li>To process listing fees or other transactions via trusted third-party payment processors.</li>
            <li>To detect, prevent, and respond to fraudulent or unauthorized activities.</li>
            <li>To analyse user behaviour and improve features, design, and content.</li>
            <li>To send you updates, promotions, or relevant property listings (you can opt out anytime).</li>
            <li>To meet obligations under Canadian law or respond to lawful requests from authorities.</li>
          </ul>

          <hr className="my-6 border-gray-200" />

          <h2>How We Share Your Information</h2>
          <ul>
            <li>To trusted partners who process data on our behalf (e.g., hosting, analytics, or payment processing).</li>
            <li>Limited information may be shared when you interact with other users (e.g., contacting a property lister).</li>
            <li>If required by law, court order, or to protect the rights and safety of the Company and others.</li>
            <li>In the event of a merger, acquisition, or sale of assets, your data may be transferred to the successor entity.</li>
            <li>We may share de-identified statistics and trends with third parties for analytics purposes.</li>
          </ul>
          <p>We do not sell or rent your personal information to third parties for their own marketing purposes.</p>

          <hr className="my-6 border-gray-200" />

          <h2>Third-Party Links and Services</h2>
          <p>
            The Platform may include links to external websites or integrated
            services (such as Facebook, Google, or property management systems).
            These third parties may collect information independently, and their
            practices are governed by their own privacy policies. We encourage
            you to review those policies before engaging with them.
          </p>

          <h2>Data Security</h2>
          <p>
            We implement reasonable administrative, technical, and physical
            safeguards to protect your personal data. However, no system can
            guarantee 100% security. You share information at your own risk.
            If a data breach occurs, we will notify affected users and
            regulatory authorities in accordance with applicable Canadian law.
          </p>

          <h2>Your Rights & Choices</h2>
          <ul>
            <li>Access and request a copy of your personal information;</li>
            <li>Correct inaccuracies in your data;</li>
            <li>Withdraw consent for certain uses (e.g., marketing);</li>
            <li>Request deletion of your personal information (subject to legal obligations).</li>
          </ul>
          <p>To exercise these rights, please contact us at findmyrentals.ca@gmail.com.</p>

          <h2>Data Retention</h2>
          <p>
            We retain your personal information only for as long as necessary
            to fulfill the purposes outlined in this Privacy Policy, unless a
            longer retention period is required by law.
          </p>

          <h2>International Users</h2>
          <p>
            The Platform is hosted in Canada. If you are accessing from outside
            Canada, your information may be transferred and stored in Canada. By
            using the Platform, you consent to this transfer.
          </p>

          <h2>Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy periodically. Any changes will be
            posted on the Platform with an updated “Last Revised” date.
            Continued use of the Platform after updates constitutes acceptance
            of the revised policy.
          </p>

          <h2>Contact Us</h2>
          <p>
            If you have any questions, concerns, or complaints regarding this
            Privacy Policy or our data practices, please contact:
          </p>
          <ul>
            <li>Email: findmyrentals.ca@gmail.com</li>
            <li>Address: Canada</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
