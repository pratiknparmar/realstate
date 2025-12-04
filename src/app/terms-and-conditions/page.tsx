"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function TermsAndConditions() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen bg-gray-50 py-12">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="absolute left-10 top-[5rem] rounded-full bg-[#353537] p-2 flex items-center justify-center shadow-md hover:bg-gray-700 transition-colors"
      >
        <Image
          src="/icons/backbuttonn.svg"
          width={24}
          height={24}
          alt="Back"
        />
      </button>

      <div className="max-w-3xl mx-auto px-6">
        <div className="bg-white rounded-xl shadow-md p-10 prose prose-sm sm:prose lg:prose-lg max-w-none">
          <h1 className="text-3xl font-semibold text-gray-900 text-center mb-10">
            Terms and Conditions
          </h1>

          <p>
            These Terms and Conditions of Use (&ldquo;Terms&rdquo;) constitute a legally
            binding agreement between you (&quot;you&quot;, &quot;your&quot;, or &quot;User&quot;) and
            findmyrentals (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), a corporation
            incorporated and existing under the laws of Canada, with respect to
            your use of the website, mobile application, platform, and
            associated services (collectively, the &ldquo;Platform&rdquo;).
          </p>

          <p>
            By accessing or using the Platform, you acknowledge that you have
            read, understood, and agreed to be bound by these Terms, together
            with our Privacy Policy. If you do not agree to these Terms, you
            must refrain from accessing or using the Platform.
          </p>

          <hr className="my-8 border-gray-200" />

          <h2>Platform Overview</h2>
          <p>
            The Platform functions as an online marketplace and intermediary
            service, facilitating the listing of residential rental properties
            and the connection of individuals seeking shared accommodation in
            Canada. The Company does not own, manage, lease, or broker any of
            the properties listed, nor does it act as an agent for any user.
          </p>

          <hr className="my-8 border-gray-200" />

          <h2>Eligibility</h2>
          <p>
            Use of the Platform is permitted only to individuals who are at
            least the age of majority in their province or territory of
            residence. By accessing the Platform, you represent and warrant
            that you are legally eligible to contract under applicable law. If
            you are under the age of majority, you may only use the Platform
            under the supervision and consent of a parent or legal guardian.
          </p>

          <hr className="my-8 border-gray-200" />

          <h2>User Accounts</h2>
          <p>
            <strong>Registration:</strong> To access certain features of the
            Platform, you must register for an account and provide accurate,
            complete, and current information. You agree to update such
            information promptly in the event of any changes.
          </p>
          <p>
            <strong>Security:</strong> You are solely responsible for
            maintaining the confidentiality and security of your login
            credentials and for all activities conducted through your account.
          </p>
          <p>
            <strong>Restrictions:</strong> You agree not to:
          </p>
          <ul>
            <li>Register more than one account per individual;</li>
            <li>Impersonate another person or entity;</li>
            <li>Use the Platform for any unlawful, misleading, fraudulent, or harmful purpose.</li>
          </ul>

          <hr className="my-8 border-gray-200" />

          <h2>User Categories</h2>
          <p>The Platform facilitates access and interaction among the following categories of users:</p>
          <ul>
            <li>General Users: Individuals searching for rental properties or shared accommodations;</li>
            <li>Listers: Landlords, property owners, or property managers posting property listings;</li>
            <li>Roommate Seekers: Individuals searching for flatmates or co-tenants.</li>
          </ul>
          <p>We do not verify, endorse, or assume responsibility for the conduct, legitimacy, or representations made by any user, including property owners or renters.</p>

          <hr className="my-8 border-gray-200" />

          {/* Continue with the remaining sections... */}
        </div>
      </div>
    </div>
  );
}
