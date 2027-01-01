using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CameraPuzzle.Infrastructure.Migrations;

/// <inheritdoc />
public partial class _20270101133556_AddCollectiblesAndTenMaps : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "CollectibleItems",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                MapId = table.Column<int>(type: "INTEGER", nullable: false),
                Name = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                Description = table.Column<string>(type: "TEXT", nullable: false),
                Category = table.Column<string>(type: "TEXT", nullable: false),
                IconKey = table.Column<string>(type: "TEXT", nullable: false),
                PosX = table.Column<float>(type: "REAL", nullable: false),
                PosY = table.Column<float>(type: "REAL", nullable: false),
                PosZ = table.Column<float>(type: "REAL", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_CollectibleItems", x => x.Id);
                table.ForeignKey(
                    name: "FK_CollectibleItems_Maps_MapId",
                    column: x => x.MapId,
                    principalTable: "Maps",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "UserCollectibles",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                UserId = table.Column<string>(type: "TEXT", nullable: false),
                CollectibleItemId = table.Column<int>(type: "INTEGER", nullable: false),
                FoundAtUtc = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserCollectibles", x => x.Id);
                table.ForeignKey(
                    name: "FK_UserCollectibles_CollectibleItems_CollectibleItemId",
                    column: x => x.CollectibleItemId,
                    principalTable: "CollectibleItems",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_CollectibleItems_MapId",
            table: "CollectibleItems",
            column: "MapId");

        migrationBuilder.CreateIndex(
            name: "IX_UserCollectibles_CollectibleItemId",
            table: "UserCollectibles",
            column: "CollectibleItemId");

        migrationBuilder.CreateIndex(
            name: "IX_UserCollectibles_UserId_CollectibleItemId",
            table: "UserCollectibles",
            columns: new[] { "UserId", "CollectibleItemId" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UserCollectibles");

        migrationBuilder.DropTable(
            name: "CollectibleItems");
    }
}
