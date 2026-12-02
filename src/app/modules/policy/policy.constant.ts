export const POLICY_TYPES = [
  'privacy-policy',
  'return-policy',
  'terms-and-conditions',
] as const;

export type PolicyType = (typeof POLICY_TYPES)[number];

// "Reset to default" ar prothombar seed korar jonno default content
export const DEFAULT_POLICIES: Record<
  PolicyType,
  { title: string; summary: string; content: string }
> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    summary: 'How CoCoBot collects, uses and protects customer information.',
    content: `CoCoBot ("we", "us", "our") respects your privacy. This policy explains what information we collect when you visit our website or place an order, and how we use it.

## Information We Collect
- Full name, phone number and delivery address you provide when placing an order
- Email address (optional), if you choose to share it
- Order details such as products purchased, quantities and payment method
- Basic technical data such as browser type and pages visited, used to improve the website

## How We Use Your Information
- To confirm, process and deliver your orders
- To contact you by phone, SMS or WhatsApp about your order status
- To provide customer support, warranty service and handle returns
- To improve our products, website and services

## Sharing Your Information
We never sell your personal information. We only share the details needed with trusted partners who help us run the store, such as courier services (for delivery) and payment providers (for bKash, Nagad or card payments).

## Robot Device Privacy
CoCoBot robots run on local firmware. They do not record, store or upload your conversations, audio or video to our servers.

## Data Security
We take reasonable measures to protect your information from unauthorized access, loss or misuse.

## Contact Us
If you have any questions about this policy, please reach out through our Contact Us page.`,
  },
  'return-policy': {
    title: 'Return & Refund Policy',
    summary: 'Conditions for returning products and getting a refund.',
    content: `We want you to be happy with your CoCoBot. If something is not right, this policy explains how returns and refunds work.

## Eligibility for Return
- Return requests must be made within 7 days of delivery
- The product must be unused, undamaged and in its original packaging with all accessories
- Proof of purchase (order ID or invoice) is required

## Non-Returnable Cases
- Products damaged due to misuse, water or physical impact
- Products with missing parts or packaging
- Requests made after the return window has passed

## Damaged or Wrong Product
If you receive a damaged, defective or wrong product, please contact us within 48 hours of delivery with photos or a video. We will arrange a replacement or full refund at no extra cost.

## Refund Process
- Once we receive and inspect the returned product, we will notify you of the approval
- Approved refunds are processed within 7–10 working days
- Refunds are sent to the original payment method (bKash, Nagad, card) or by mobile banking for Cash on Delivery orders
- Delivery charges are non-refundable unless the product was damaged or wrong

## Contact Us
To start a return, please reach out through our Contact Us page with your order ID.`,
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions',
    summary: 'Rules and terms for using the CoCoBot website and placing orders.',
    content: `By using the CoCoBot website and placing an order, you agree to the following terms and conditions.

## Orders
- All orders are subject to availability and confirmation
- We may contact you by phone to confirm your order before shipping
- We reserve the right to cancel any order in case of incorrect pricing, stock issues or suspected fraud

## Pricing & Payment
- All prices are listed in Bangladeshi Taka (BDT)
- Prices may change at any time without prior notice
- We accept Cash on Delivery, bKash, Nagad and card payments

## Delivery
- Delivery times are estimates and may vary depending on your location and courier
- Please check the product at the time of delivery when possible

## Warranty
Products come with the warranty stated on the product page. Warranty does not cover damage caused by misuse, accidents or unauthorized repair.

## Intellectual Property
All content on this website, including logos, images and text, belongs to CoCoBot and may not be used without permission.

## Changes to These Terms
We may update these terms from time to time. Continued use of the website means you accept the updated terms.

## Contact Us
For any questions about these terms, please reach out through our Contact Us page.`,
  },
};
