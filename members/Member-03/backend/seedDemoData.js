const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");

const User = require("../../../Member-04/backend/models/User");
const Community = require("../../../Member-05/backend/models/Community");
const Membership = require("../../../Member-05/backend/models/Membership");
const Post = require("../../../Member-06/backend/models/Post");
const Event = require("../../../Member-07/backend/models/Event");
const Opportunity = require("../../../Member-07/backend/models/Opportunity");
const Business = require("../../../Member-08/backend/models/Business");

async function seedDemoData() {
  const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
  const demoUser = await User.findOneAndUpdate(
    { email: "demo-team@mosaicklink.local" },
    { $setOnInsert: { name: "MosaicLink Demo Team", email: "demo-team@mosaicklink.local", passwordHash, bio: "A shared demo account used to introduce MosaicLink.", location: "Nairobi, Kenya" } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  const communitySeeds = [
    { name: "Creative Minds Collective", slug: "creative-minds-collective", description: "A welcoming space for makers, designers and curious minds to share ideas and learn from one another.", category: "Arts & creativity" },
    { name: "Tech for Good Africa", slug: "tech-for-good-africa", description: "People using technology, collaboration and practical skills to solve meaningful community challenges.", category: "Technology" },
    { name: "Green Neighbourhoods", slug: "green-neighbourhoods", description: "Neighbours sharing simple ideas and local action for cleaner, greener and healthier places.", category: "Environment" }
  ];

  const communities = [];
  for (const data of communitySeeds) {
    const community = await Community.findOneAndUpdate(
      { slug: data.slug },
      { $setOnInsert: { ...data, createdBy: demoUser._id, visibility: "public", status: "active" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    communities.push(community);
    await Membership.updateOne(
      { community: community._id, user: demoUser._id },
      { $setOnInsert: { community: community._id, user: demoUser._id, role: "owner", status: "active" } },
      { upsert: true }
    );
  }

  const posts = [
    "What is one small thing your community could do this month that would make a real difference?",
    "We're collecting practical ideas for a neighbourhood skills-sharing morning. What would you love to teach or learn?",
    "A reminder that collaboration starts with listening. Make room for someone else's perspective today."
  ];
  for (const body of posts) {
    await Post.updateOne(
      { author: demoUser._id, body },
      { $setOnInsert: { author: demoUser._id, body, visibility: "public", status: "published" } },
      { upsert: true }
    );
  }

  const now = Date.now();
  const eventSeeds = [
    { title: "Community Builders Meetup", description: "Meet local organizers, exchange practical ideas and connect with people growing neighbourhood projects.", startsAt: new Date(now + 10 * 86400000), endsAt: new Date(now + 10 * 86400000 + 2 * 3600000), venue: "Nairobi · Community Hub", capacity: 80 },
    { title: "Designing for Real Impact", description: "A friendly online workshop about designing useful services with and for the communities they support.", startsAt: new Date(now + 16 * 86400000), endsAt: new Date(now + 16 * 86400000 + 90 * 60000), venue: "Online · Live session", capacity: 120 }
  ];
  for (const data of eventSeeds) {
    await Event.updateOne(
      { title: data.title, organizer: demoUser._id },
      { $setOnInsert: { ...data, organizer: demoUser._id, status: "published" } },
      { upsert: true }
    );
  }

  const opportunitySeeds = [
    { title: "Community Outreach Coordinator", description: "Support community outreach, coordinate local partners and help turn volunteer ideas into practical neighbourhood projects.", organization: "Umoja Initiative", category: "volunteering", location: "Nairobi · Flexible", deadline: new Date(now + 35 * 86400000) },
    { title: "Junior Product Design Intern", description: "Work with a small product team to research user needs, prototype accessible experiences and learn through guided feedback.", organization: "Northstar Labs", category: "internship", location: "Hybrid · Nairobi", deadline: new Date(now + 45 * 86400000) }
  ];
  for (const data of opportunitySeeds) {
    await Opportunity.updateOne(
      { title: data.title, createdBy: demoUser._id },
      { $setOnInsert: { ...data, createdBy: demoUser._id, status: "open" } },
      { upsert: true }
    );
  }

  const businessSeeds = [
    { name: "Umoja Community Kitchen", category: "Food & hospitality", description: "Affordable meals and catering with a community-first approach for local gatherings and neighbourhood events.", location: "Nairobi, Kenya" },
    { name: "Green Steps Studio", category: "Environment", description: "Practical sustainability support for homes, schools and neighbourhood groups working toward greener spaces.", location: "Kiambu, Kenya" },
    { name: "Northstar Creative Lab", category: "Creative services", description: "Brand, design and digital support for growing local initiatives, social enterprises and community projects.", location: "Nairobi, Kenya" }
  ];
  for (const data of businessSeeds) {
    await Business.updateOne(
      { name: data.name, submittedBy: demoUser._id },
      { $setOnInsert: { ...data, submittedBy: demoUser._id, status: "approved" } },
      { upsert: true }
    );
  }

  console.log("MosaicLink demo content is ready.");
}

module.exports = seedDemoData;
