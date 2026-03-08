import { prisma } from "../prisma/client";
import { LinkPrecedence } from "@prisma/client";

export const identifyContact = async (data: { email?: string; phoneNumber?: string }) => {
  const { email, phoneNumber } = data;

  const matches = await prisma.contact.findMany({
    where: {
      OR: [
        { email: email ?? undefined },
        { phoneNumber: phoneNumber ?? undefined }
      ],
      deletedAt: null
    },
    orderBy: {
      createdAt: "asc"
    }
  });

  if (matches.length === 0) {
    const newContact = await prisma.contact.create({
      data: {
        email: email ?? null,
        phoneNumber: phoneNumber ?? null,
        linkPrecedence: LinkPrecedence.primary
      }
    });

    return {
      contact: {
        primaryContactId: newContact.id,
        emails: email ? [email] : [],
        phoneNumbers: phoneNumber ? [phoneNumber] : [],
        secondaryContactIds: []
      }
    };
  }

  const primaryIds = new Set<number>();

  matches.forEach((contact) => {
    if (contact.linkPrecedence === LinkPrecedence.primary) {
      primaryIds.add(contact.id);
    } else if (contact.linkedId) {
      primaryIds.add(contact.linkedId);
    }
  });

  const primaryContacts = await prisma.contact.findMany({
    where: {
      id: { in: Array.from(primaryIds) }
    },
    orderBy: { createdAt: "asc" }
  });

  const truePrimary = primaryContacts[0];

  if (primaryContacts.length > 1) {
    const demoteIds = primaryContacts.slice(1).map((p) => p.id);

    await prisma.contact.updateMany({
      where: { id: { in: demoteIds } },
      data: {
        linkPrecedence: LinkPrecedence.secondary,
        linkedId: truePrimary.id
      }
    });

    await prisma.contact.updateMany({
      where: {
        linkedId: { in: demoteIds },
        deletedAt: null
      },
      data: {
        linkedId: truePrimary.id
      }
    });
  }

  const allContacts = await prisma.contact.findMany({
    where: {
      OR: [
        { id: truePrimary.id },
        { linkedId: truePrimary.id },
        { id: { in: matches.map((m) => m.id) } }
      ],
      deletedAt: null
    }
  });

  const existingEmails = new Set(allContacts.map((c) => c.email).filter(Boolean));
  const existingPhones = new Set(allContacts.map((c) => c.phoneNumber).filter(Boolean));

  const emailIsNew = email && !existingEmails.has(email);
  const phoneIsNew = phoneNumber && !existingPhones.has(phoneNumber);

  if (emailIsNew || phoneIsNew) {
    const secondary = await prisma.contact.create({
      data: {
        email: email ?? null,
        phoneNumber: phoneNumber ?? null,
        linkedId: truePrimary.id,
        linkPrecedence: LinkPrecedence.secondary
      }
    });

    allContacts.push(secondary);
  }

  const emails: string[] = [];
  const phoneNumbers: string[] = [];
  const secondaryContactIds: number[] = [];

  if (truePrimary.email) emails.push(truePrimary.email);
  if (truePrimary.phoneNumber) phoneNumbers.push(truePrimary.phoneNumber);

  for (const c of allContacts) {
    if (c.id === truePrimary.id) continue;

    if (c.email && !emails.includes(c.email)) {
      emails.push(c.email);
    }

    if (c.phoneNumber && !phoneNumbers.includes(c.phoneNumber)) {
      phoneNumbers.push(c.phoneNumber);
    }

    if (c.linkPrecedence === LinkPrecedence.secondary) {
      secondaryContactIds.push(c.id);
    }
  }

  return {
    contact: {
      primaryContactId: truePrimary.id,
      emails,
      phoneNumbers,
      secondaryContactIds
    }
  };
};