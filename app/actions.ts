"use server"

import prisma from "@/lib/prisma";
import { Invoice } from "@/type";
import { randomBytes } from "crypto";

export async function checkAndAddUser(email: string, name: string) {
    if (!email) return;
    try {
        const existingUser = await prisma.user.findUnique({
            where: {
                email: email
            }
        })

        if (!existingUser && name) {
            await prisma.user.create({
                data: {
                    email,
                    name
                }
            })
        }

    } catch (error) {
        console.error(error)
    }
}

const generateUniqueId = async () => {
    let uniqueId;
    let isUnique = false;

    while (!isUnique) {
        uniqueId = randomBytes(3).toString('hex')
        const existingInvoice = await prisma.invoice.findUnique({
            where: {
                id: uniqueId
            }
        })
        if (!existingInvoice) {
            isUnique = true;
        }
    }
    return uniqueId
}

export async function createEmptyInvoice(email: string, name: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                email: email
            }
        })

        const invoiceId = await generateUniqueId() as string

        if (user) {
            const newInvoice = await prisma.invoice.create({
                data: {
                    id: invoiceId,
                    name: name,
                    userId: user?.id,
                    issuerName: "",
                    issuerAddress: "",
                    clientName: "",
                    clientAddress: "",
                    invoiceDate: "",
                    dueDate: "",
                    vatActive: false,
                    vatRate: 20,
                }
            })
        }
    } catch (error) {
        console.error(error)
    }
}

export async function getInvoicesByEmail(email: string) {
    if (!email) return;
    try {
        const user = await prisma.user.findUnique({
            where: {
                email: email
            },
            include: {
                invoices: {
                    include: {
                        lines: true,
                    }
                }
            }
        })
        // Statuts possibles :
        // 1: Brouillon
        // 2: En attente
        // 3: Payée
        // 4: Annulée
        // 5: Impayé
        if (user) {
            const today = new Date()
            const updatedInvoices = await Promise.all(
                user.invoices.map(async (invoice) => {
                    const dueDate = new Date(invoice.dueDate)
                    if (
                        dueDate < today &&
                        invoice.status == 2
                    ) {
                        const updatedInvoice = await prisma.invoice.update({
                            where: { id: invoice.id },
                            data: { status: 5 },
                            include: { lines: true }
                        })
                        return updatedInvoice
                    }
                    return invoice
                })
            )
            return updatedInvoices

        }
    } catch (error) {
        console.error(error)
    }
}

export async function getInvoiceById(invoiceId: string) {
    try {
        const invoice = await prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                lines: true
            }
        })
        if (!invoice) {
            throw new Error("Facture non trouvée.");
        }
        return invoice
    } catch (error) {
        console.error(error)
    }
}

export async function updateInvoice(invoice: Invoice) {
    try {
        const existingInvoice = await prisma.invoice.findUnique({
            where: { id: invoice.id },
            include: {
                lines: true
            }
        })

        if (!existingInvoice) {
            throw new Error(`Facture avec l'ID ${invoice.id} introuvable.`);
        }

        await prisma.invoice.update({
            where: { id: invoice.id },
            data: {
                issuerName: invoice.issuerName,
                issuerAddress: invoice.issuerAddress,
                clientName: invoice.clientName,
                clientAddress: invoice.clientAddress,
                invoiceDate: invoice.invoiceDate,
                dueDate: invoice.dueDate,
                vatActive: invoice.vatActive,
                vatRate: invoice.vatRate,
                status: invoice.status,
            },
        })

        const existingLines = existingInvoice.lines

        const receivedLines = invoice.lines

        const linesToDelete = existingLines.filter(
            (existingLine) => !receivedLines.some((line) => line.id === existingLine.id)
        )

        if (linesToDelete.length > 0) {
            await prisma.invoiceLine.deleteMany({
                where: {
                    id: { in: linesToDelete.map((line) => line.id) }
                }
            })
        }

        for (const line of receivedLines) {
            const existingLine = existingLines.find((l) => l.id == line.id)
            if (existingLine) {
                const hasChanged =
                    line.description !== existingLine.description ||
                    line.quantity !== existingLine.quantity ||
                    line.unitPrice !== existingLine.unitPrice;

                if (hasChanged) {
                    await prisma.invoiceLine.update({
                        where: { id: line.id },
                        data: {
                            description: line.description,
                            quantity: line.quantity,
                            unitPrice: line.unitPrice,

                        }
                    })
                }
            } else {
                //créer une nouvelle ligne
                await prisma.invoiceLine.create({
                    data: {
                        description: line.description,
                        quantity: line.quantity,
                        unitPrice: line.unitPrice,
                        invoiceId: invoice.id
                    }
                })

            }
        }

    } catch (error) {
        console.error(error)
    }
}

export async function deleteInvoice(invoiceId: string) {
    try {
        const deleteInvoice = await prisma.invoice.delete({
            where: { id: invoiceId }
        })
        if (!deleteInvoice) {
            throw new Error("Erreur lors de la suppression de la facture.");
        }
    } catch (error) {
        console.error(error)
    }
}




// export async function getInvoicesByDateAndUser(date: string, userId: string) {
//     try {
//         // Convertir la date en format Date pour la comparer avec la BDD
//         const selectedDate = new Date(date);
//         selectedDate.setHours(0, 0, 0, 0); // Mettre l'heure à 00:00:00

//         const nextDay = new Date(selectedDate);
//         nextDay.setDate(nextDay.getDate() + 1); // Passer au jour suivant

//         const invoices = await prisma.invoice.findMany({
//             where: {
//                 createdAt: {
//                     gte: selectedDate, // >= date sélectionnée à 00:00:00
//                     lt: nextDay       // < jour suivant à 00:00:00
//                 },
//                 userId: userId // Filtrer par utilisateur (caissière)
//             },
//             include: {
//                 user: true,  // Inclure les infos de l'utilisateur qui a créé la facture
//                 lines: true  // Inclure les lignes de facturation
//             }
//         });

//         return invoices;
//     } catch (error) {
//         console.error("Erreur lors de la récupération des factures par jour pour l'utilisateur :", error);
//     }
// }




export async function getInvoicesByDate(date: string) {
    try {
        // Convertir la date en format Date pour la comparer avec la BDD
        const selectedDate = new Date(date);
        selectedDate.setHours(0, 0, 0, 0); // Mettre l'heure à 00:00:00

        const nextDay = new Date(selectedDate);
        nextDay.setDate(nextDay.getDate() + 1); // Passer au jour suivant

        const invoices = await prisma.invoice.findMany({
            where: {
                createdAt: {
                    gte: selectedDate, // >= date sélectionnée à 00:00:00
                    lt: nextDay       // < jour suivant à 00:00:00
                }
            },
            include: {
                user: true,  // Inclure les infos de l'utilisateur qui a créé la facture
                lines: true  // Inclure les lignes de facturation
            }
        });

        return invoices;
    } catch (error) {
        console.error("Erreur lors de la récupération des factures par jour :", error);
    }
}


export async function getInvoicesByDateAndUser(date: string, userId: string) {
    try {
        const selectedDate = new Date(date);
        selectedDate.setHours(0, 0, 0, 0); // Réinitialiser l'heure à 00:00:00

        const nextDay = new Date(selectedDate);
        nextDay.setDate(nextDay.getDate() + 1); // Passer au jour suivant

        const invoices = await prisma.invoice.findMany({
            where: {
                createdAt: {
                    gte: selectedDate, // >= début de la journée
                    lt: nextDay       // < début du jour suivant
                },
                userId: userId      // Filtrer par l'utilisateur (caissière)
            },
            include: {
                user: true,
                lines: true
            }
        });

        return invoices;
    } catch (error) {
        console.error("Erreur lors de la récupération des factures :", error);
    }
}
